// MURALIZE production server: serves the built site from /dist and the enquiry API.
// Run `npm run build` first, then `npm start`. Configuration: see .env.example.

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { enquiryRoutes, isConfigured } from './enquiry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* no .env file: use the real environment */ }

const env = process.env;
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

export function configFromEnv(e = env) {
  const smtp = e.SMTP_HOST ? {
    host: e.SMTP_HOST,
    port: Number(e.SMTP_PORT || 587),
    secure: e.SMTP_SECURE === 'true',
    auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASS } : undefined,
  } : null;
  return {
    port: Number(e.PORT || 8787),
    dist: path.resolve(ROOT, e.DIST_DIR || 'dist'),
    smtp,
    mailTo: e.ENQUIRY_TO || '',
    mailFrom: e.ENQUIRY_FROM || '',
    webhookUrl: e.ENQUIRY_WEBHOOK_URL || '',
    webhookSecret: e.ENQUIRY_WEBHOOK_SECRET || '',
    storeDir: e.ENQUIRY_STORE_DIR ? path.resolve(ROOT, e.ENQUIRY_STORE_DIR) : '',
    allowedOrigins: list(e.ALLOWED_ORIGINS),
    trustProxy: e.TRUST_PROXY === 'true',
  };
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml', '.vtt', '.webmanifest']);

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // the small theme/language bootstrap in index.html
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '),
};

function cacheFor(rel) {
  if (rel.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (rel.endsWith('.html')) return 'no-cache';
  if (rel.startsWith('/media/') || rel.startsWith('/portfolio/') || rel.startsWith('/brand/')) return 'public, max-age=604800';
  return 'public, max-age=3600';
}

async function resolveFile(dist, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return null; }
  if (rel.includes('\0')) return null;
  const candidates = [rel, path.posix.join(rel, 'index.html')];
  for (const c of candidates) {
    const abs = path.join(dist, path.posix.normalize(c));
    if (!abs.startsWith(dist + path.sep) && abs !== dist) return null;
    try { const s = await stat(abs); if (s.isFile()) return { abs, rel: c, size: s.size, mtime: s.mtime }; } catch { /* next */ }
  }
  return null;
}

const gzCache = new Map();

async function serveFile(req, res, file, status = 200) {
  const ext = path.extname(file.abs).toLowerCase();
  const headers = { ...SECURITY, 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': cacheFor(file.rel), 'Last-Modified': file.mtime.toUTCString() };

  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '') && file.size > 1024) {
    const key = `${file.abs}:${file.mtime.getTime()}`;
    let gz = gzCache.get(key);
    if (!gz) { gz = gzipSync(await readFile(file.abs)); gzCache.set(key, gz); }
    res.writeHead(status, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': gz.length, Vary: 'Accept-Encoding' });
    return res.end(req.method === 'HEAD' ? undefined : gz);
  }

  // Byte ranges, so video can stream and seek (required by Safari).
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && status === 200) {
    let start = range[1] === '' ? file.size - Number(range[2]) : Number(range[1]);
    let end = range[1] !== '' && range[2] !== '' ? Number(range[2]) : file.size - 1;
    if (range[1] === '') end = file.size - 1;
    if (start < 0) start = 0;
    if (start >= file.size || end < start) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${file.size}` });
      return res.end();
    }
    end = Math.min(end, file.size - 1);
    res.writeHead(206, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${file.size}`, 'Content-Length': end - start + 1 });
    if (req.method === 'HEAD') return res.end();
    return createReadStream(file.abs, { start, end }).pipe(res);
  }

  res.writeHead(status, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Length': file.size });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file.abs).pipe(res);
}

export function createApp(cfg) {
  const api = enquiryRoutes(cfg);
  return async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname.startsWith('/api/')) return await api(req, res);
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, SECURITY); return res.end(); }

      // Bare root: send visitors to their language. The page itself also redirects with JS.
      if (url.pathname === '/') {
        const ar = /^ar\b/i.test(String(req.headers['accept-language'] || ''));
        res.writeHead(302, { ...SECURITY, Location: ar ? '/ar/' : '/en/', Vary: 'Accept-Language', 'Cache-Control': 'no-cache' });
        return res.end();
      }

      const file = await resolveFile(cfg.dist, url.pathname);
      if (file) return await serveFile(req, res, file);

      // Unknown path without an extension: let the app render its "page not found" with a 404 status.
      if (!path.extname(url.pathname)) {
        const lang = url.pathname.startsWith('/ar') ? 'ar' : 'en';
        const shell = (await resolveFile(cfg.dist, `/${lang}/404.html`)) || (await resolveFile(cfg.dist, '/index.html'));
        if (shell) return await serveFile(req, res, shell, 404);
      }
      res.writeHead(404, { ...SECURITY, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    } catch (e) {
      console.error(e);
      if (!res.headersSent) res.writeHead(500, SECURITY);
      res.end();
    }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cfg = configFromEnv();
  const server = http.createServer(createApp(cfg));
  server.requestTimeout = 120_000;
  server.headersTimeout = 30_000;
  server.listen(cfg.port, () => {
    const channels = [cfg.smtp && cfg.mailTo && 'email', cfg.webhookUrl && 'webhook', cfg.storeDir && 'local folder'].filter(Boolean);
    console.log(`MURALIZE server on http://localhost:${cfg.port}`);
    console.log(isConfigured(cfg)
      ? `Enquiries are LIVE, delivered by: ${channels.join(', ')}`
      : 'Enquiries are NOT configured: the questionnaire runs as a development preview and cannot send. See .env.example.');
  });
}

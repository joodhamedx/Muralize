// POST /api/enquiry and GET /api/status.
// The server is the authority: it repeats every client check, inspects file
// contents, and only reports success once the enquiry has actually been delivered.

import Busboy from 'busboy';
import { createHmac, randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validateEnquiry, LIMITS } from '../shared/enquiry.js';
import { toHtml, toText } from './format.mjs';

const MB = 1024 * 1024;
const FILE_FIELDS = { wallPhotos: 'wall', references: 'reference' };

/** Identify a file by its first bytes, not by its name or declared type. */
export function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { type: 'image/jpeg', ext: 'jpg' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { type: 'image/png', ext: 'png' };
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return { type: 'image/webp', ext: 'webp' };
  if (buf.toString('latin1', 0, 5) === '%PDF-') return { type: 'application/pdf', ext: 'pdf' };
  if (buf.toString('latin1', 4, 8) === 'ftyp') {
    const brand = buf.toString('latin1', 8, 12);
    if (['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis'].includes(brand)) return { type: 'image/heic', ext: 'heic' };
    if (['mif1', 'msf1', 'heif'].includes(brand)) return { type: 'image/heif', ext: 'heif' };
  }
  return null;
}

const safeName = (name, ext) => {
  const base = String(name || 'file').replace(/\.[^.]*$/, '').normalize('NFKC').replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file';
  return `${base}.${ext}`;
};

function makeRef() {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  return `MRL-${ymd}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

/** Simple in-memory rate limiter: `max` requests per `windowMs` per key. */
export function rateLimiter({ max = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) { hits.set(key, list); return false; }
    list.push(now); hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    return true;
  };
}

export function isConfigured(cfg) {
  return Boolean((cfg.smtp && cfg.mailTo) || cfg.webhookUrl || cfg.storeDir);
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function clientIp(req, cfg) {
  if (cfg.trustProxy) {
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (fwd) return fwd;
  }
  return req.socket.remoteAddress || 'unknown';
}

function originAllowed(req, cfg) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts from older browsers; other checks still apply
  if (cfg.allowedOrigins.length) return cfg.allowedOrigins.includes(origin);
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

/** Parse the multipart body with hard limits. Rejects on any violation. */
function parse(req) {
  return new Promise((resolve, reject) => {
    let bb;
    try {
      bb = Busboy({
        headers: req.headers,
        limits: { fileSize: LIMITS.maxFileMB * MB, files: LIMITS.maxFiles, fields: 8, fieldSize: 64 * 1024, parts: LIMITS.maxFiles + 8 },
      });
    } catch { reject(Object.assign(new Error('bad_request'), { status: 400 })); return; }
    const fields = {};
    const files = [];
    let total = 0;
    let failed = null;
    const fail = (code, status = 400) => { if (!failed) failed = Object.assign(new Error(code), { status }); };

    bb.on('field', (name, val, info) => { if (info.valueTruncated) fail('field_too_large', 413); else fields[name] = val; });
    bb.on('file', (name, stream, info) => {
      const group = FILE_FIELDS[name];
      if (!group) { stream.resume(); fail('unexpected_file'); return; }
      const chunks = [];
      stream.on('data', (c) => {
        total += c.length;
        if (total > LIMITS.maxTotalMB * MB) { fail('too_large', 413); stream.resume(); return; }
        if (!failed) chunks.push(c);
      });
      stream.on('limit', () => fail('file_too_large', 413));
      stream.on('end', () => {
        if (failed) return;
        const buf = Buffer.concat(chunks);
        const kind = sniff(buf);
        if (!kind) { fail('bad_file_type', 415); return; }
        files.push({ group, name: safeName(info.filename, kind.ext), type: kind.type, size: buf.length, buf });
      });
    });
    bb.on('filesLimit', () => fail('too_many_files', 413));
    bb.on('partsLimit', () => fail('too_many_parts', 413));
    bb.on('fieldsLimit', () => fail('too_many_fields', 413));
    bb.on('error', () => fail('bad_request'));
    bb.on('close', () => (failed ? reject(failed) : resolve({ fields, files })));
    req.pipe(bb);
  });
}

async function deliver(cfg, enquiry, log) {
  const results = [];
  const meta = { ref: enquiry.ref, lang: enquiry.lang, receivedAt: enquiry.receivedAt, answers: enquiry.answers, files: enquiry.files.map(({ group, name, type, size }) => ({ group, name, type, size })) };

  if (cfg.storeDir) {
    try {
      const dir = path.join(cfg.storeDir, enquiry.ref);
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await writeFile(path.join(dir, 'enquiry.json'), JSON.stringify(meta, null, 2), { mode: 0o600 });
      await writeFile(path.join(dir, 'enquiry.txt'), toText(meta), { mode: 0o600 });
      let i = 0;
      for (const f of enquiry.files) await writeFile(path.join(dir, `${String(++i).padStart(2, '0')}-${f.group}-${f.name}`), f.buf, { mode: 0o600 });
      results.push(true);
    } catch (e) { log('store failed', e.message); results.push(false); }
  }

  if (cfg.smtp && cfg.mailTo) {
    try {
      const nodemailer = (await import('nodemailer')).default;
      const transport = nodemailer.createTransport(cfg.smtp);
      const who = enquiry.answers.businessName || enquiry.answers.name;
      await transport.sendMail({
        from: cfg.mailFrom || cfg.smtp.auth?.user,
        to: cfg.mailTo,
        replyTo: enquiry.answers.email || undefined,
        subject: `New enquiry ${enquiry.ref}${who ? ` · ${who}` : ''}`,
        text: toText(meta),
        html: toHtml(meta),
        attachments: enquiry.files.map((f) => ({ filename: f.name, content: f.buf, contentType: f.type })),
      });
      results.push(true);
    } catch (e) { log('email failed', e.message); results.push(false); }
  }

  if (cfg.webhookUrl) {
    try {
      const body = JSON.stringify(meta);
      const headers = { 'Content-Type': 'application/json', 'User-Agent': 'muralize-website' };
      if (cfg.webhookSecret) headers['X-Muralize-Signature'] = `sha256=${createHmac('sha256', cfg.webhookSecret).update(body).digest('hex')}`;
      const r = await fetch(cfg.webhookUrl, { method: 'POST', headers, body, signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      results.push(true);
    } catch (e) { log('webhook failed', e.message); results.push(false); }
  }

  return results.some(Boolean);
}

export function enquiryRoutes(cfg, { log = console.error } = {}) {
  const allow = rateLimiter({ max: cfg.rateMax ?? 5, windowMs: cfg.rateWindowMs ?? 15 * 60 * 1000 });

  return async function handle(req, res) {
    const url = new URL(req.url, 'http://x');

    if (url.pathname === '/api/status') {
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method_not_allowed' });
      return send(res, 200, { enquiries: isConfigured(cfg) ? 'live' : 'not_configured' });
    }

    if (url.pathname !== '/api/enquiry') return send(res, 404, { error: 'not_found' });
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' });

    const drain = () => req.resume();
    if (!isConfigured(cfg)) { drain(); return send(res, 503, { error: 'not_configured' }); }
    if (!originAllowed(req, cfg)) { drain(); return send(res, 403, { error: 'origin' }); }
    if (!/^multipart\/form-data/i.test(req.headers['content-type'] || '')) { drain(); return send(res, 415, { error: 'unsupported' }); }
    const declared = Number(req.headers['content-length'] || 0);
    if (declared > (LIMITS.maxTotalMB + 2) * MB) { drain(); return send(res, 413, { error: 'too_large' }); }
    if (!allow(clientIp(req, cfg))) { drain(); return send(res, 429, { error: 'rate_limited' }); }

    let body;
    try { body = await parse(req); } catch (e) { return send(res, e.status || 400, { error: e.message }); }
    const { fields, files } = body;

    // Spam checks. Real visitors never fill the hidden field, and take more than a few seconds.
    if (fields.website) return send(res, 400, { error: 'rejected' });
    const startedAt = Number(fields.startedAt);
    if (!Number.isFinite(startedAt) || Date.now() - startedAt < LIMITS.minFillSeconds * 1000) return send(res, 400, { error: 'too_fast' });

    let answers;
    try { answers = JSON.parse(fields.answers || '{}'); } catch { return send(res, 400, { error: 'bad_json' }); }
    const { ok, errors, value } = validateEnquiry(answers, { stage: 'all' });
    if (!ok) return send(res, 400, { errors });

    const enquiry = { ref: makeRef(), lang: fields.lang === 'ar' ? 'ar' : 'en', receivedAt: new Date().toISOString(), answers: value, files };
    const delivered = await deliver(cfg, enquiry, log);
    if (!delivered) return send(res, 502, { error: 'delivery_failed' });
    return send(res, 200, { ok: true, ref: enquiry.ref });
  };
}

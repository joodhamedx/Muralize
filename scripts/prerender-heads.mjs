// After `vite build`: writes one HTML file per page and language, each with the
// right <html lang/dir>, title, description, canonical, hreflang and Open Graph
// tags, so search engines and link previews get correct metadata without running
// JavaScript. Also writes sitemap.xml and robots.txt.
//
// Set SITE_URL (or VITE_SITE_URL) to the public address, e.g. https://muralize.example
// Without it, canonical links are relative and no sitemap is produced.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* optional */ }
const DIST = path.join(ROOT, 'dist');
const seo = JSON.parse(await readFile(path.join(ROOT, 'shared/seo.json'), 'utf8'));
// Load the portfolio (TypeScript) through Vite, so this works on every supported Node version.
const vite = await createServer({ root: ROOT, logLevel: 'silent', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const { projects } = await vite.ssrLoadModule('/src/content/portfolio/projects.ts');
await vite.close();
const SITE = (process.env.SITE_URL || process.env.VITE_SITE_URL || '').replace(/\/$/, '');
const PREVIEW = process.env.VITE_PORTFOLIO_PREVIEW === 'true';
const LANGS = ['en', 'ar'];
const LOCALE = { en: 'en_GB', ar: 'ar_JO' };

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (p) => (SITE ? SITE + p : p);
const pagePath = (lang, sub) => (sub ? `/${lang}/${sub}` : `/${lang}/`); // matches the app's own links

function render(lang, sub, entry, { noindex = false, alternates = true } = {}) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const other = lang === 'en' ? 'ar' : 'en';
  const head = [
    `<title>${esc(entry.title)}</title>`,
    `<meta name="description" content="${esc(entry.description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : '',
    alternates ? `<link rel="canonical" href="${esc(url(pagePath(lang, sub)))}" />` : '',
    alternates ? `<link rel="alternate" hreflang="${lang}" href="${esc(url(pagePath(lang, sub)))}" />` : '',
    alternates ? `<link rel="alternate" hreflang="${other}" href="${esc(url(pagePath(other, sub)))}" />` : '',
    alternates ? `<link rel="alternate" hreflang="x-default" href="${esc(url(pagePath('en', sub)))}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(seo[lang].siteName)}" />`,
    `<meta property="og:title" content="${esc(entry.title)}" />`,
    `<meta property="og:description" content="${esc(entry.description)}" />`,
    `<meta property="og:locale" content="${LOCALE[lang]}" />`,
    `<meta property="og:locale:alternate" content="${LOCALE[other]}" />`,
    SITE ? `<meta property="og:url" content="${esc(url(pagePath(lang, sub)))}" />` : '',
    `<meta property="og:image" content="${esc(url(`/brand/og-${lang}.jpg`))}" />`,
    `<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].filter(Boolean).join('\n  ');

  return template
    .replace(/<html lang="[^"]*" dir="[^"]*"/, `<html lang="${lang}" dir="${dir}"`)
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('<!--seo-->', head);
}

async function write(rel, html) {
  const file = path.join(DIST, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

const urls = [];
for (const lang of LANGS) {
  for (const [key, { path: sub }] of Object.entries(seo.routes)) {
    await write(path.join(lang, sub, 'index.html'), render(lang, sub, seo[lang][key]));
    urls.push(sub);
  }
  // Project pages: published always; drafts only in preview builds (and never indexed).
  for (const p of projects) {
    if (p.status !== 'published' && !PREVIEW) continue;
    const sub = `${seo.routes.work.path}/${p.slug}`;
    const entry = {
      title: seo[lang].project.title.replace('{title}', p.title[lang]),
      description: seo[lang].project.description.replace('{summary}', p.summary[lang]),
    };
    await write(path.join(lang, sub, 'index.html'), render(lang, sub, entry, { noindex: p.status !== 'published' }));
    if (p.status === 'published') urls.push(sub);
  }
  await write(path.join(lang, '404.html'), render(lang, '', seo[lang].notFound, { noindex: true, alternates: false }));
}

const unique = [...new Set(urls)];
if (SITE) {
  const body = unique.flatMap((sub) => LANGS.map((lang) => `  <url>
    <loc>${esc(url(pagePath(lang, sub)))}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(url(pagePath(l, sub)))}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(url(pagePath('en', sub)))}" />
  </url>`)).join('\n');
  await writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`);
}
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);

console.log(`Prerendered ${unique.length} pages × ${LANGS.length} languages${SITE ? ' + sitemap.xml' : ' (no SITE_URL: sitemap skipped)'}.`);

// Run with: npm run test:api
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, readdir, readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from './index.mjs';
import { sniff } from './enquiry.mjs';

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);
const valid = {
  businessType: 'hospitality', businessName: 'Test Café', scope: 'feature', moods: ['warm'],
  name: 'Test Person', email: 'test@example.com', consent: true,
};

let tmp, live, off;
async function serve(cfg) {
  const server = http.createServer(createApp(cfg));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
function form(answers, { started = Date.now() - 60_000, trap = '', files = [] } = {}) {
  const fd = new FormData();
  fd.append('answers', JSON.stringify(answers));
  fd.append('lang', 'en');
  fd.append('startedAt', String(started));
  fd.append('website', trap);
  for (const [field, name, buf, type] of files) fd.append(field, new Blob([buf], { type }), name);
  return fd;
}
const post = (base, body, headers = {}) => fetch(`${base}/api/enquiry`, { method: 'POST', body, headers });

before(async () => {
  tmp = await mkdtemp(path.join(os.tmpdir(), 'muralize-'));
  const dist = path.join(tmp, 'dist');
  await mkdir(path.join(dist, 'en'), { recursive: true });
  await writeFile(path.join(dist, 'index.html'), '<!doctype html><title>app</title>');
  await writeFile(path.join(dist, 'en', 'index.html'), '<!doctype html><title>en</title>');
  await writeFile(path.join(dist, 'video.mp4'), Buffer.alloc(1000, 1));
  const base = { dist, smtp: null, mailTo: '', webhookUrl: '', webhookSecret: '', allowedOrigins: [], trustProxy: false };
  live = await serve({ ...base, storeDir: path.join(tmp, 'store'), rateMax: 6 });
  off = await serve({ ...base, storeDir: '' });
});
after(async () => { live.server.close(); off.server.close(); await rm(tmp, { recursive: true, force: true }); });

test('status reports whether enquiries can be delivered', async () => {
  assert.deepEqual(await (await fetch(`${live.url}/api/status`)).json(), { enquiries: 'live' });
  assert.deepEqual(await (await fetch(`${off.url}/api/status`)).json(), { enquiries: 'not_configured' });
});

test('an unconfigured server refuses honestly instead of pretending', async () => {
  const r = await post(off.url, form(valid));
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'not_configured');
});

test('server-side validation returns field codes', async () => {
  const r = await post(live.url, form({ ...valid, email: 'not-an-email', consent: false }));
  assert.equal(r.status, 400);
  const { errors } = await r.json();
  assert.equal(errors.email, 'email');
  assert.equal(errors.consent, 'consent');
});

test('requires a name and at least one contact method', async () => {
  const r = await post(live.url, form({ ...valid, email: '', phone: '' }));
  assert.equal((await r.json()).errors.contact, 'contact');
});

test('honeypot and too-fast submissions are rejected', async () => {
  assert.equal((await post(live.url, form(valid, { trap: 'http://spam' }))).status, 400);
  assert.equal((await post(live.url, form(valid, { started: Date.now() }))).status, 400);
});

test('files are checked by content, not by name', async () => {
  const fake = Buffer.from('<script>alert(1)</script>'.padEnd(64, ' '));
  const r = await post(live.url, form(valid, { files: [['wallPhotos', 'photo.png', fake, 'image/png']] }));
  assert.equal(r.status, 415);
});

test('cross-origin posts are refused', async () => {
  const r = await post(live.url, form(valid), { Origin: 'https://evil.example' });
  assert.equal(r.status, 403);
});

test('a valid enquiry is stored and returns a reference', async () => {
  const r = await post(live.url, form(valid, { files: [['wallPhotos', '../../etc/wall photo.png', PNG, 'image/png']] }));
  assert.equal(r.status, 200);
  const { ok, ref } = await r.json();
  assert.equal(ok, true);
  assert.match(ref, /^MRL-\d{6}-[0-9A-F]{6}$/);
  const dir = path.join(tmp, 'store', ref);
  const names = await readdir(dir);
  assert.ok(names.includes('enquiry.json'));
  assert.ok(names.some((n) => n.endsWith('-wall-wall-photo.png')), names.join(','));
  const saved = JSON.parse(await readFile(path.join(dir, 'enquiry.json'), 'utf8'));
  assert.equal(saved.answers.businessName, 'Test Café');
});

test('rate limiting kicks in', async () => {
  let last;
  for (let i = 0; i < 8; i++) last = await post(live.url, form({ ...valid, consent: false }));
  assert.equal(last.status, 429);
});

test('magic-byte sniffing', () => {
  assert.equal(sniff(PNG).type, 'image/png');
  assert.equal(sniff(Buffer.from('%PDF-1.7 ......')).type, 'application/pdf');
  assert.equal(sniff(Buffer.from('GIF89a........')), null);
});

test('static: language redirect, ranges and path traversal', async () => {
  const root = await fetch(`${live.url}/`, { redirect: 'manual', headers: { 'Accept-Language': 'ar-JO,ar;q=0.9' } });
  assert.equal(root.status, 302);
  assert.equal(root.headers.get('location'), '/ar/');
  const en = await fetch(`${live.url}/en/`);
  assert.equal(await en.text(), '<!doctype html><title>en</title>');
  assert.ok(en.headers.get('content-security-policy'));
  const part = await fetch(`${live.url}/video.mp4`, { headers: { Range: 'bytes=100-199' } });
  assert.equal(part.status, 206);
  assert.equal((await part.arrayBuffer()).byteLength, 100);
  const trav = await fetch(`${live.url}/..%2f..%2fpackage.json`);
  assert.notEqual(trav.status, 200);
  const missing = await fetch(`${live.url}/en/no-such-page`);
  assert.equal(missing.status, 404);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';
import { saveAdmin } from '../src/auth.js';

const db = openDb(':memory:');
saveAdmin(db, 'a@b.co', 'a-long-test-password');
const app = await createApp(db, { uploadDir: mkdtempSync(join(tmpdir(), 'tx-')), siteUrl: 'http://x.test' });
const server = app.listen(0);
const base = `http://localhost:${server.address().port}`;
test.after(() => server.close());

const H = { 'Content-Type': 'application/json', 'X-Requested-With': 'techxnom' };
const call = (path, opts = {}) => fetch(base + path, { redirect: 'manual', ...opts, headers: { ...H, ...(opts.headers || {}) } });
let cookie;
const authed = (opts = {}) => ({ ...opts, headers: { Cookie: cookie, ...(opts.headers || {}) } });

test('generates 300+ indexable pages', async () => {
  const xml = await (await call('/api/page?path=/')).status;
  assert.equal(xml, 200);
  const sm = await (await fetch(base + '/sitemap.xml')).text();
  assert.ok((sm.match(/<loc>/g) || []).length >= 300);
});

test('unknown pages return 404', async () => {
  assert.equal((await call('/api/page?path=/services/seo/atlantis')).status, 404);
  assert.equal((await call('/api/page?path=/a/b/c/d')).status, 404);
});

test('admin API needs a session and the anti-CSRF header', async () => {
  assert.equal((await call('/api/admin/enquiries')).status, 401);
  assert.equal((await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
});

test('login, cookie flags, CMS edit changes public page and sitemap', async () => {
  const bad = await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', password: 'nope' }) });
  assert.equal(bad.status, 401);
  const ok = await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', password: 'a-long-test-password' }) });
  assert.equal(ok.status, 200);
  const set = ok.headers.get('set-cookie');
  assert.match(set, /HttpOnly/i); assert.match(set, /SameSite=Strict/i);
  cookie = set.split(';')[0];

  // Override one landing page heading
  const create = await call('/api/admin/content', authed({ method: 'POST', body: JSON.stringify({ type: 'landing', slug: 'seo--legal', title: 'x', data: { heading: 'Custom SEO heading' }, published: true }) }));
  assert.equal(create.status, 200);
  const page = await (await call('/api/page?path=/services/seo/legal')).json();
  assert.equal(page.landing.heading, 'Custom SEO heading');

  // Unpublish it: page disappears and sitemap shrinks
  const before = ((await (await fetch(base + '/sitemap.xml')).text()).match(/<loc>/g) || []).length;
  const { id } = await create.json();
  await call(`/api/admin/content/${id}`, authed({ method: 'PUT', body: JSON.stringify({ type: 'landing', slug: 'seo--legal', title: 'x', data: {}, published: false }) }));
  assert.equal((await call('/api/page?path=/services/seo/legal')).status, 404);
  const after = ((await (await fetch(base + '/sitemap.xml')).text()).match(/<loc>/g) || []).length;
  assert.equal(after, before - 1);
});

test('content validation rejects bad input', async () => {
  const bad = (body) => call('/api/admin/content', authed({ method: 'POST', body: JSON.stringify(body) }));
  assert.equal((await bad({ type: 'page', slug: 'About', title: 't', data: {} })).status, 400);
  assert.equal((await bad({ type: 'page', slug: 'services', title: 't', data: {} })).status, 400);
  assert.equal((await bad({ type: 'nope', slug: 'x', title: 't' })).status, 400);
  assert.equal((await bad({ type: 'service', slug: 'seo', title: 't', data: { group: 'Technology', summary: 's', work: 'w', measure: 'm', deliverables: ['a'] } })).status, 409);
});

test('enquiries: validated, stored, honeypot, CSV formula safe', async () => {
  const send = (b) => call('/api/enquiries', { method: 'POST', body: JSON.stringify(b) });
  assert.equal((await send({ name: 'A', email: 'bad', message: 'hi' })).status, 400);
  assert.equal((await send({ name: '=cmd|x', email: 'a@b.co', message: 'A real message here', website: 'spam' })).status, 200);
  assert.equal((await send({ name: '=HYPERLINK("x")', email: 'a@b.co', message: 'A real message here' })).status, 200);
  const rows = await (await call('/api/admin/enquiries', authed())).json();
  assert.equal(rows.length, 1); // honeypot one dropped
  const csv = await (await call('/api/admin/enquiries.csv', authed())).text();
  assert.match(csv, /"'=HYPERLINK/);
});

test('uploads accept real images only', async () => {
  const up = (bytes, name) => { const f = new FormData(); f.append('file', new Blob([bytes]), name); return fetch(base + '/api/admin/uploads', { method: 'POST', headers: { Cookie: cookie, 'X-Requested-With': 'techxnom' }, body: f }); };
  assert.equal((await up(Buffer.from('<script>alert(1)</script>'), 'x.png')).status, 400);
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(20)]);
  const res = await up(png, 'evil.html');
  assert.equal(res.status, 200);
  const { url } = await res.json();
  assert.match(url, /\.png$/);
});

test('login is rate limited and logout ends the session', async () => {
  for (let i = 0; i < 8; i++) await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', password: 'wrong' }) });
  const r = await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', password: 'wrong' }) });
  assert.equal(r.status, 429);
  await call('/api/admin/logout', authed({ method: 'POST' }));
  assert.equal((await call('/api/admin/me', authed())).status, 401);
});

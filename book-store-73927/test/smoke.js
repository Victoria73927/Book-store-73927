// End-to-end check: starts this Book Store (A) and a copy of the partner
// Electronics Store (B, from ../crossapp if present, otherwise a tiny mock),
// points each one at the other's API, checks CRUD and the integration in both
// directions, then stops B to check that A survives an outage.
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const http = require('http');
const assert = require('assert');

const root = path.join(__dirname, '..');
const A = 'http://localhost:4201', B = 'http://localhost:4202';
const wait = ms => new Promise(r => setTimeout(r, ms));
async function j(url, opts) { const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts }); return { status: r.status, body: r.status === 204 ? null : await r.json() }; }

function startA() {
  const env = { ...process.env, PORT: '4201', PARTNER_API_URL: `${B}/api/products`, PARTNER_TIMEOUT_MS: '2000', SUPABASE_URL: '', SUPABASE_KEY: '' };
  return spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: 'ignore' });
}
function startB() {
  const partnerDir = path.join(root, '..', 'crossapp');
  if (fs.existsSync(path.join(partnerDir, 'server.js'))) {
    const env = { ...process.env, PORT: '4202', PARTNER_API_URL: `${A}/api/books`, PARTNER_TIMEOUT_MS: '2000', SUPABASE_URL: '', SUPABASE_KEY: '' };
    const p = spawn(process.execPath, ['server.js'], { cwd: partnerDir, env, stdio: 'ignore' });
    return { kill: () => p.kill(), real: true };
  }
  const srv = http.createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify([{ id: 1, name: 'Wireless Mouse', category: 'Accessories', price: 79.99, quantity: 25 }])); }).listen(4202);
  return { kill: () => srv.close(), real: false };
}

(async () => {
  const a = startA(); const b = startB();
  await wait(1200);
  try {
    let r = await j(`${A}/api/books`); assert.equal(r.status, 200); assert.equal(r.body.length, 3);
    r = await j(`${A}/api/books`, { method: 'POST', body: JSON.stringify({ title: 'Refactoring', author: 'Martin Fowler', price: 139, quantity: 3 }) });
    assert.equal(r.status, 201); const id = r.body.id;
    r = await j(`${A}/api/books/${id}`, { method: 'PUT', body: JSON.stringify({ price: 129 }) }); assert.equal(r.body.price, 129);
    r = await j(`${A}/api/books`, { method: 'POST', body: JSON.stringify({ title: '', price: -1 }) }); assert.equal(r.status, 400);
    r = await j(`${A}/api/books/999`); assert.equal(r.status, 404);

    r = await j(`${A}/api/external-products`); assert.equal(r.body.available, true); assert.ok(r.body.products.length > 0);
    if (b.real) {
      r = await j(`${B}/api/external-products`); assert.equal(r.body.available, true);
      assert.ok(r.body.products.some(p => p.name === 'Refactoring' && p.author === 'Martin Fowler'), 'Electronics Store sees the new book');
    }
    r = await j(`${A}/api/books/${id}`, { method: 'DELETE' }); assert.equal(r.status, 204);

    b.kill(); await wait(500);
    r = await j(`${A}/api/external-products`); assert.equal(r.body.available, false);
    r = await j(`${A}/api/books`); assert.equal(r.status, 200, 'local books still work while partner is down');
    console.log(`All checks passed: CRUD, validation, integration${b.real ? ' in both directions' : ''}, partner outage handled.`);
  } catch (e) {
    console.error('FAILED:', e.message); process.exitCode = 1;
  } finally { a.kill(); b.kill(); }
})();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { store, validate, ValidationError } = require('./src/store');
const { fetchPartnerProducts } = require('./src/partner');

const app = express();
const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'Macpepple Book Store';
const PARTNER_NAME = process.env.PARTNER_NAME || 'Odeinde Electronics Store (74363)';

app.use(cors()); // the partner application (and anyone) may call this public API
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: 'id must be a positive whole number' });
    return null;
  }
  return id;
}

// Small helper so async errors end up in the error handler (with a 500).
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- Info ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: APP_NAME, storage: store.kind, time: new Date().toISOString() });
});

app.get('/api/info', (req, res) => {
  res.json({ app: APP_NAME, partner: PARTNER_NAME, partnerConfigured: true });
});

// ---------- Own books (CRUD) ----------
app.get('/api/books', wrap(async (req, res) => {
  res.json(await store.list());
}));

app.get('/api/books/:id', wrap(async (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const book = await store.get(id);
  if (!book) return res.status(404).json({ error: `Book ${id} not found` });
  res.json(book);
}));

app.post('/api/books', wrap(async (req, res) => {
  const book = await store.create(validate(req.body));
  res.status(201).json(book);
}));

app.put('/api/books/:id', wrap(async (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const book = await store.update(id, validate(req.body, true));
  if (!book) return res.status(404).json({ error: `Book ${id} not found` });
  res.json(book);
}));

app.delete('/api/books/:id', wrap(async (req, res) => {
  const id = parseId(req, res); if (id === null) return;
  const removed = await store.remove(id);
  if (!removed) return res.status(404).json({ error: `Book ${id} not found` });
  res.status(204).end();
}));

// ---------- External supplier products (partner REST API, called from this backend) ----------
app.get('/api/external-products', wrap(async (req, res) => {
  const result = await fetchPartnerProducts();
  res.json({ partner: PARTNER_NAME, ...result });
}));

// Unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Error handler
app.use((err, req, res, next) => {
  if (err instanceof ValidationError) return res.status(400).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`${APP_NAME} running on http://localhost:${PORT} (storage: ${store.kind})`));
}

module.exports = app;

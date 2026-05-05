require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { initDb } = require('./db');
const auth = require('./routes/auth');
const zones = require('./routes/zones');
const sessions = require('./routes/sessions');
const vehicles = require('./routes/vehicles');
const paymentMethods = require('./routes/paymentMethods');
const me = require('./routes/me');

initDb();

if (!process.env.JWT_SECRET) {
  console.warn('[parkway-api] JWT_SECRET is unset; using dev default. Set JWT_SECRET in production.');
}

const app = express();
const corsOrigin = process.env.WEB_ORIGIN
  ? process.env.WEB_ORIGIN.split(',').map((s) => s.trim())
  : true;
app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'parkway-api' }));

app.use('/auth', auth);
app.use('/zones', zones);
app.use('/sessions', sessions);
app.use('/vehicles', vehicles);
app.use('/payment-methods', paymentMethods);
app.use('/me', me);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal error' });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`parkway-api listening on :${port}`));

const router = require('express').Router();
const { z } = require('zod');
const { db } = require('../db');
const { requireAuth } = require('../auth');

router.use(requireAuth);

function priceFor(zone, minutes) {
  return Math.round((zone.hourly_rate_cents * minutes) / 60);
}

router.get('/', (req, res) => {
  const { status } = req.query;
  let sql = `
    SELECT s.*, z.zone_number, z.name AS zone_name, z.city, z.address,
           v.plate, v.state AS plate_state, v.nickname
    FROM sessions s
    JOIN zones z ON z.id = s.zone_id
    JOIN vehicles v ON v.id = s.vehicle_id
    WHERE s.user_id = ?
  `;
  const args = [req.userId];
  if (status) {
    sql += ' AND s.status = ?';
    args.push(status);
  }
  sql += ' ORDER BY s.started_at DESC LIMIT 200';
  res.json({ sessions: db.prepare(sql).all(...args) });
});

router.get('/active', (req, res) => {
  const rows = db.prepare(`
    SELECT s.*, z.zone_number, z.name AS zone_name, z.city, z.address,
           v.plate, v.state AS plate_state, v.nickname
    FROM sessions s
    JOIN zones z ON z.id = s.zone_id
    JOIN vehicles v ON v.id = s.vehicle_id
    WHERE s.user_id = ? AND s.status = 'active'
    ORDER BY s.started_at DESC
  `).all(req.userId);
  res.json({ sessions: rows });
});

const startSchema = z.object({
  zone_number: z.string(),
  vehicle_id: z.number().int(),
  minutes: z.number().int().min(15).max(720),
  payment_method_id: z.number().int().optional(),
});

router.post('/', (req, res, next) => {
  const parsed = startSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const { zone_number, vehicle_id, minutes, payment_method_id } = parsed.data;

  const zone = db.prepare('SELECT * FROM zones WHERE zone_number = ?').get(zone_number);
  if (!zone) return next({ status: 404, message: 'Zone not found' });
  if (minutes > zone.max_minutes) {
    return next({ status: 400, message: `Zone ${zone.zone_number} max is ${zone.max_minutes} minutes` });
  }

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(vehicle_id, req.userId);
  if (!vehicle) return next({ status: 404, message: 'Vehicle not found' });

  let pm = null;
  if (payment_method_id) {
    pm = db.prepare('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?').get(payment_method_id, req.userId);
  } else {
    pm = db.prepare('SELECT * FROM payment_methods WHERE user_id = ? AND is_default = 1').get(req.userId);
  }
  if (!pm) return next({ status: 400, message: 'No payment method on file' });

  const totalCents = priceFor(zone, minutes);
  const expiresAt = new Date(Date.now() + minutes * 60_000).toISOString();
  const result = db.prepare(`
    INSERT INTO sessions (user_id, zone_id, vehicle_id, payment_method_id, expires_at, total_cents, status)
    VALUES (?, ?, ?, ?, ?, ?, 'active')
  `).run(req.userId, zone.id, vehicle.id, pm.id, expiresAt, totalCents);

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(result.lastInsertRowid);
  res.json({ session, zone, vehicle, payment_method: { brand: pm.brand, last4: pm.last4 } });
});

const extendSchema = z.object({ minutes: z.number().int().min(15).max(720) });

router.post('/:id/extend', (req, res, next) => {
  const parsed = extendSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const { minutes } = parsed.data;

  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!session) return next({ status: 404, message: 'Session not found' });
  if (session.status !== 'active') return next({ status: 400, message: 'Session is not active' });

  const zone = db.prepare('SELECT * FROM zones WHERE id = ?').get(session.zone_id);
  const newExpiry = new Date(new Date(session.expires_at).getTime() + minutes * 60_000).toISOString();
  const additional = priceFor(zone, minutes);

  db.prepare('UPDATE sessions SET expires_at = ?, total_cents = total_cents + ? WHERE id = ?')
    .run(newExpiry, additional, session.id);

  const updated = db.prepare('SELECT * FROM sessions WHERE id = ?').get(session.id);
  res.json({ session: updated });
});

router.post('/:id/stop', (req, res, next) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!session) return next({ status: 404, message: 'Session not found' });
  if (session.status !== 'active') return next({ status: 400, message: 'Session is not active' });

  db.prepare("UPDATE sessions SET status = 'stopped', stopped_at = CURRENT_TIMESTAMP WHERE id = ?").run(session.id);
  const updated = db.prepare('SELECT * FROM sessions WHERE id = ?').get(session.id);
  res.json({ session: updated });
});

router.get('/:id', (req, res, next) => {
  const row = db.prepare(`
    SELECT s.*, z.zone_number, z.name AS zone_name, z.city, z.address,
           v.plate, v.state AS plate_state, v.nickname
    FROM sessions s
    JOIN zones z ON z.id = s.zone_id
    JOIN vehicles v ON v.id = s.vehicle_id
    WHERE s.id = ? AND s.user_id = ?
  `).get(req.params.id, req.userId);
  if (!row) return next({ status: 404, message: 'Session not found' });
  res.json({ session: row });
});

module.exports = router;

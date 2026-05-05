const router = require('express').Router();
const { z } = require('zod');
const { db } = require('../db');
const { requireAuth } = require('../auth');

router.use(requireAuth);

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM vehicles WHERE user_id = ? ORDER BY is_default DESC, id ASC').all(req.userId);
  res.json({ vehicles: rows });
});

const vehicleSchema = z.object({
  plate: z.string().min(1).max(10),
  state: z.string().min(2).max(3).optional(),
  nickname: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  color: z.string().optional(),
  is_default: z.boolean().optional(),
});

router.post('/', (req, res, next) => {
  const parsed = vehicleSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const v = parsed.data;

  if (v.is_default) {
    db.prepare('UPDATE vehicles SET is_default = 0 WHERE user_id = ?').run(req.userId);
  }
  const result = db.prepare(`
    INSERT INTO vehicles (user_id, plate, state, nickname, make, model, color, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.userId, v.plate, v.state || null, v.nickname || null, v.make || null, v.model || null, v.color || null, v.is_default ? 1 : 0);
  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(result.lastInsertRowid);
  res.json({ vehicle });
});

router.patch('/:id', (req, res, next) => {
  const existing = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) return next({ status: 404, message: 'Vehicle not found' });
  const parsed = vehicleSchema.partial().safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const v = { ...existing, ...parsed.data };
  if (parsed.data.is_default) {
    db.prepare('UPDATE vehicles SET is_default = 0 WHERE user_id = ?').run(req.userId);
  }
  db.prepare(`
    UPDATE vehicles SET plate=?, state=?, nickname=?, make=?, model=?, color=?, is_default=?
    WHERE id = ?
  `).run(v.plate, v.state, v.nickname, v.make, v.model, v.color, v.is_default ? 1 : 0, existing.id);
  res.json({ vehicle: db.prepare('SELECT * FROM vehicles WHERE id = ?').get(existing.id) });
});

router.delete('/:id', (req, res, next) => {
  const existing = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) return next({ status: 404, message: 'Vehicle not found' });
  db.prepare('DELETE FROM vehicles WHERE id = ?').run(existing.id);
  res.json({ ok: true });
});

module.exports = router;

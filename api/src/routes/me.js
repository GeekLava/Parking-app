const router = require('express').Router();
const { z } = require('zod');
const { db } = require('../db');
const { requireAuth } = require('../auth');

router.use(requireAuth);

router.get('/', (req, res, next) => {
  const user = db.prepare('SELECT id, email, first_name, last_name, phone, created_at FROM users WHERE id = ?').get(req.userId);
  if (!user) return next({ status: 404, message: 'User not found' });
  res.json({ user });
});

const patchSchema = z.object({
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  phone: z.string().optional(),
});

router.patch('/', (req, res, next) => {
  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  const next_ = { ...existing, ...parsed.data };
  db.prepare('UPDATE users SET first_name = ?, last_name = ?, phone = ? WHERE id = ?')
    .run(next_.first_name, next_.last_name, next_.phone, req.userId);
  const user = db.prepare('SELECT id, email, first_name, last_name, phone, created_at FROM users WHERE id = ?').get(req.userId);
  res.json({ user });
});

module.exports = router;

const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { db } = require('../db');
const { signToken } = require('../auth');

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  phone: z.string().optional(),
});

router.post('/signup', (req, res, next) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const { email, password, first_name, last_name, phone } = parsed.data;

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return next({ status: 409, message: 'Email already registered' });

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(`
    INSERT INTO users (email, password_hash, first_name, last_name, phone)
    VALUES (?, ?, ?, ?, ?)
  `).run(email, hash, first_name, last_name, phone || null);

  const user = db.prepare('SELECT id, email, first_name, last_name, phone FROM users WHERE id = ?').get(result.lastInsertRowid);
  res.json({ token: signToken(user), user });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const { email, password } = parsed.data;

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return next({ status: 401, message: 'Invalid email or password' });
  }
  const { password_hash, ...user } = row;
  res.json({ token: signToken(user), user });
});

module.exports = router;

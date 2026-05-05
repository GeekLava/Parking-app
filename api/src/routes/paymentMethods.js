const router = require('express').Router();
const { z } = require('zod');
const { db } = require('../db');
const { requireAuth } = require('../auth');

router.use(requireAuth);

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT id, brand, last4, exp_month, exp_year, is_default
    FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC, id ASC
  `).all(req.userId);
  res.json({ payment_methods: rows });
});

// Mock add: accepts a fake card object, only stores last4 + brand.
const addSchema = z.object({
  number: z.string().regex(/^\d{12,19}$/),
  exp_month: z.number().int().min(1).max(12),
  exp_year: z.number().int().min(new Date().getFullYear()),
  cvc: z.string().regex(/^\d{3,4}$/),
  brand: z.string().optional(),
  is_default: z.boolean().optional(),
});

function detectBrand(num) {
  if (/^4/.test(num)) return 'Visa';
  if (/^5[1-5]/.test(num)) return 'Mastercard';
  if (/^3[47]/.test(num)) return 'Amex';
  if (/^6/.test(num)) return 'Discover';
  return 'Card';
}

router.post('/', (req, res, next) => {
  const parsed = addSchema.safeParse(req.body);
  if (!parsed.success) return next({ status: 400, message: parsed.error.message });
  const { number, exp_month, exp_year, brand, is_default } = parsed.data;
  const last4 = number.slice(-4);
  const detectedBrand = brand || detectBrand(number);
  if (is_default) {
    db.prepare('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?').run(req.userId);
  }
  const result = db.prepare(`
    INSERT INTO payment_methods (user_id, brand, last4, exp_month, exp_year, is_default)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(req.userId, detectedBrand, last4, exp_month, exp_year, is_default ? 1 : 0);
  const pm = db.prepare('SELECT id, brand, last4, exp_month, exp_year, is_default FROM payment_methods WHERE id = ?').get(result.lastInsertRowid);
  res.json({ payment_method: pm });
});

router.delete('/:id', (req, res, next) => {
  const existing = db.prepare('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);
  if (!existing) return next({ status: 404, message: 'Payment method not found' });
  db.prepare('DELETE FROM payment_methods WHERE id = ?').run(existing.id);
  res.json({ ok: true });
});

module.exports = router;

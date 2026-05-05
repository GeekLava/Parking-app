const router = require('express').Router();
const { db } = require('../db');

// Haversine distance in miles
function distanceMi(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

router.get('/', (req, res) => {
  const { q, lat, lng, limit = 25 } = req.query;
  let rows;
  if (q) {
    rows = db.prepare(`
      SELECT * FROM zones
      WHERE zone_number LIKE ? OR name LIKE ? OR city LIKE ?
      LIMIT ?
    `).all(`%${q}%`, `%${q}%`, `%${q}%`, Number(limit));
  } else {
    rows = db.prepare('SELECT * FROM zones LIMIT ?').all(Number(limit));
  }

  if (lat && lng) {
    rows = rows
      .map((z) => ({ ...z, distance_mi: distanceMi(Number(lat), Number(lng), z.lat, z.lng) }))
      .sort((a, b) => a.distance_mi - b.distance_mi);
  }
  res.json({ zones: rows });
});

router.get('/:zoneNumber', (req, res, next) => {
  const zone = db.prepare('SELECT * FROM zones WHERE zone_number = ?').get(req.params.zoneNumber);
  if (!zone) return next({ status: 404, message: 'Zone not found' });
  res.json({ zone });
});

module.exports = router;

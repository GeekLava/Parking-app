const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'parkway.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plate TEXT NOT NULL,
      state TEXT,
      nickname TEXT,
      make TEXT,
      model TEXT,
      color TEXT,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS payment_methods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      brand TEXT NOT NULL,
      last4 TEXT NOT NULL,
      exp_month INTEGER NOT NULL,
      exp_year INTEGER NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS zones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      zone_number TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      hourly_rate_cents INTEGER NOT NULL,
      max_minutes INTEGER NOT NULL DEFAULT 240,
      enforcement_hours TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      zone_id INTEGER NOT NULL REFERENCES zones(id),
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id),
      payment_method_id INTEGER REFERENCES payment_methods(id),
      started_at TEXT DEFAULT CURRENT_TIMESTAMP,
      expires_at TEXT NOT NULL,
      stopped_at TEXT,
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'active'
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id, status);
    CREATE INDEX IF NOT EXISTS idx_zones_geo ON zones(lat, lng);
  `);

  seedIfEmpty();
}

function seedIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  const zoneCount = db.prepare('SELECT COUNT(*) as c FROM zones').get().c;

  if (zoneCount === 0) {
    const insertZone = db.prepare(`
      INSERT INTO zones (zone_number, name, city, address, lat, lng, hourly_rate_cents, max_minutes, enforcement_hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const zones = [
      ['1234', 'Downtown - Main St', 'Atlanta', '100 Main St', 33.7490, -84.3880, 200, 240, 'Mon-Sat 8am-10pm'],
      ['1235', 'Midtown - Peachtree', 'Atlanta', '900 Peachtree St NE', 33.7831, -84.3831, 250, 240, 'Mon-Sat 8am-10pm'],
      ['2050', 'Capitol Hill', 'Washington', '200 Maryland Ave NE', 38.8899, -77.0091, 300, 180, 'Mon-Fri 7am-6:30pm'],
      ['3120', 'SoMa Garage', 'San Francisco', '500 Howard St', 37.7886, -122.3974, 500, 480, '24/7'],
      ['4400', 'Lincoln Park', 'Chicago', '2200 N Lincoln Ave', 41.9214, -87.6376, 225, 180, 'Daily 9am-9pm'],
      ['5500', 'South Beach', 'Miami', '700 Collins Ave', 25.7793, -80.1300, 400, 240, 'Daily 9am-3am'],
    ];
    const insertMany = db.transaction((rows) => rows.forEach((r) => insertZone.run(...r)));
    insertMany(zones);
  }

  if (userCount === 0) {
    const hash = bcrypt.hashSync('demo1234', 10);
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone)
      VALUES (?, ?, ?, ?, ?)
    `).run('demo@parkway.app', hash, 'Demo', 'User', '+15551234567');
    const userId = result.lastInsertRowid;

    db.prepare(`
      INSERT INTO vehicles (user_id, plate, state, nickname, make, model, color, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `).run(userId, 'ABC1234', 'GA', 'My Civic', 'Honda', 'Civic', 'Silver');

    db.prepare(`
      INSERT INTO vehicles (user_id, plate, state, nickname, make, model, color, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `).run(userId, 'XYZ9876', 'GA', 'Truck', 'Ford', 'F-150', 'Black');

    db.prepare(`
      INSERT INTO payment_methods (user_id, brand, last4, exp_month, exp_year, is_default)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(userId, 'Visa', '4242', 12, 2030);
  }
}

module.exports = { db, initDb };

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY, ref TEXT NOT NULL, created_at TEXT NOT NULL,
  date TEXT NOT NULL, start_min INTEGER NOT NULL, end_min INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'online', status TEXT NOT NULL DEFAULT 'pending',
  service TEXT, frequency TEXT, inputs TEXT, minutes INTEGER, cleaners INTEGER, price_cents INTEGER,
  name TEXT, email TEXT, phone TEXT, address TEXT, postcode TEXT, notes TEXT, lang TEXT
);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT);

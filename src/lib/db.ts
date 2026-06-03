import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcryptjs from 'bcryptjs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'blogsmith.db');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'blocked')),
    avatar_url TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    last_login TEXT
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('bug', 'suggestion', 'improvement')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' CHECK(status IN ('new', 'reviewing', 'resolved', 'dismissed')),
    admin_note TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS usage_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    model TEXT NOT NULL,
    input_type TEXT DEFAULT 'text',
    duration_ms INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Migration: add status column if it doesn't exist (for existing DBs)
try {
  db.prepare("SELECT status FROM users LIMIT 1").get();
} catch {
  db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
}

// Seed default settings
function seedSettings() {
  const defaults: Record<string, string> = {
    rate_limit_max: '20',
    rate_limit_window_minutes: '60',
    min_password_length: '6',
    maintenance_mode: 'false',
    maintenance_message: '',
    default_model: 'googleai/gemini-2.5-flash',
    allow_registration: 'true',
    announcement_active: 'false',
    announcement_text: '',
    announcement_type: 'info',
  };

  const insertStmt = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
  );

  for (const [key, value] of Object.entries(defaults)) {
    insertStmt.run(key, value);
  }
}

// Seed default admin user if no users exist
function seedAdmin() {
  const count = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (count.count === 0) {
    const hash = bcryptjs.hashSync('Admin@123', 10);
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)'
    ).run('Admin', 'admin@blogsmith.ai', hash, 'admin', 'active');
    console.log('Default admin user created: admin@blogsmith.ai');
  }
}

seedAdmin();
seedSettings();

export default db;

-- WYZDN D1 Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  status TEXT NOT NULL DEFAULT 'active',
  region TEXT DEFAULT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Missing persons table
CREATE TABLE IF NOT EXISTS missing_persons (
  id TEXT PRIMARY KEY,
  system_id TEXT,
  name TEXT NOT NULL,
  gender TEXT,
  age INTEGER,
  id_card TEXT,
  image TEXT,
  photos TEXT,
  missing_date TEXT,
  missing_location TEXT,
  province TEXT,
  city TEXT,
  district TEXT,
  phone TEXT,
  qq TEXT,
  wechat TEXT,
  home_address TEXT,
  missing_reason TEXT,
  height TEXT,
  weight TEXT,
  characteristics TEXT,
  clothing TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  concern_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  missing_year INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Danmaku messages table
CREATE TABLE IF NOT EXISTS danmaku_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  color TEXT DEFAULT '#DC143C',
  speed INTEGER DEFAULT 5,
  font_size INTEGER DEFAULT 18,
  user_id TEXT,
  user_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Visitors tracking table
CREATE TABLE IF NOT EXISTS visitors (
  id TEXT PRIMARY KEY,
  ip TEXT,
  device TEXT,
  browser TEXT,
  os TEXT,
  location TEXT,
  path TEXT,
  screen_width INTEGER,
  screen_height INTEGER,
  language TEXT,
  referrer TEXT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Stats table (key-value for aggregate stats)
CREATE TABLE IF NOT EXISTS stats (
  key TEXT PRIMARY KEY,
  value TEXT
);

-- Clues table
CREATE TABLE IF NOT EXISTS clues (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL,
  content TEXT NOT NULL,
  date TEXT,
  location TEXT,
  image TEXT,
  user_id TEXT,
  user_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (person_id) REFERENCES missing_persons(id)
);

-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (person_id) REFERENCES missing_persons(id)
);

-- Messages table (user notifications)
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  text TEXT NOT NULL,
  unread INTEGER DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert seed admin user (password: will be set by the app on first run)
INSERT OR IGNORE INTO users (id, username, email, password, role, status, created_at)
VALUES ('admin-seed', '主管理员', 'jensenji@sohu.com', 'wyzdn2026', 'super_admin', 'active', datetime('now'));

-- Initialize stats
INSERT OR IGNORE INTO stats (key, value) VALUES ('total_visits', '0');
INSERT OR IGNORE INTO stats (key, value) VALUES ('total_logged_in', '0');

-- Seed danmaku messages
INSERT OR IGNORE INTO danmaku_messages (text, color, user_name) VALUES ('愿天下无拐，万家团圆', '#DC143C', '系统');
INSERT OR IGNORE INTO danmaku_messages (text, color, user_name) VALUES ('每一个生命都值得被找到', '#2563EB', '系统');
INSERT OR IGNORE INTO danmaku_messages (text, color, user_name) VALUES ('帮助重逢，连接牵挂', '#059669', '系统');
INSERT OR IGNORE INTO danmaku_messages (text, color, user_name) VALUES ('心有所念，终能相见', '#DC143C', '系统');

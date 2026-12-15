import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = process.env.RENDERDOCK_DATA || path.join(import.meta.dirname, "..", "data");
mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, "renderdock.db"));

db.exec(`
CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT 'default',
  plan TEXT NOT NULL DEFAULT 'free',
  monthly_quota INTEGER NOT NULL DEFAULT 200,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS usage (
  key_id INTEGER NOT NULL,
  month TEXT NOT NULL,
  renders INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key_id, month)
);
CREATE TABLE IF NOT EXISTS waitlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS pageviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  host TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL,
  ref TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

/* idempotent migration: self-serve keys record the owner's email */
const keyCols = db.prepare("PRAGMA table_info(api_keys)").all().map((c) => c.name);
if (!keyCols.includes("email")) {
  db.exec("ALTER TABLE api_keys ADD COLUMN email TEXT");
}

export function hashKey(key) {
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function createKey(name = "default", plan = "free", quota = 200) {
  const key = "rd_" + crypto.randomBytes(24).toString("base64url");
  db.prepare(
    "INSERT INTO api_keys (key_hash, name, plan, monthly_quota) VALUES (?, ?, ?, ?)"
  ).run(hashKey(key), name, plan, quota);
  return key;
}

export function keyEmailExists(email) {
  return !!db.prepare("SELECT id FROM api_keys WHERE email = ?").get(email);
}

/* self-serve signup: one free key per email, owner recorded for quota-upgrade outreach */
export function createKeyForEmail(email) {
  const key = "rd_" + crypto.randomBytes(24).toString("base64url");
  db.prepare(
    "INSERT INTO api_keys (key_hash, name, plan, monthly_quota, email) VALUES (?, ?, ?, ?, ?)"
  ).run(hashKey(key), email, "free", 200, email);
  return key;
}

export function findKey(key) {
  return db.prepare("SELECT * FROM api_keys WHERE key_hash = ?").get(hashKey(key));
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function usageFor(keyId, month) {
  const row = db.prepare("SELECT renders FROM usage WHERE key_id = ? AND month = ?").get(keyId, month);
  return row ? row.renders : 0;
}

export function incrementUsage(keyId, month) {
  db.prepare(
    `INSERT INTO usage (key_id, month, renders) VALUES (?, ?, 1)
     ON CONFLICT(key_id, month) DO UPDATE SET renders = renders + 1`
  ).run(keyId, month);
}

export function addWaitlist(email) {
  db.prepare(
    "INSERT OR IGNORE INTO waitlist (email) VALUES (?)"
  ).run(email);
  return db.prepare("SELECT COUNT(*) AS n FROM waitlist").get().n;
}

export function waitlistCount() {
  return db.prepare("SELECT COUNT(*) AS n FROM waitlist").get().n;
}

export function recordPageview(host, path, ref) {
  db.prepare("INSERT INTO pageviews (host, path, ref) VALUES (?, ?, ?)").run(host, path, ref);
}

export function pageviewStats(days) {
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 19).replace("T", " ");
  const sinceClause = "created_at >= ?";
  return {
    days,
    total: db.prepare(`SELECT COUNT(*) AS n FROM pageviews WHERE ${sinceClause}`).get(since).n,
    by_path: db.prepare(`SELECT path, COUNT(*) AS n FROM pageviews WHERE ${sinceClause} GROUP BY path ORDER BY n DESC LIMIT 100`).all(since),
    by_host: db.prepare(`SELECT host, COUNT(*) AS n FROM pageviews WHERE ${sinceClause} GROUP BY host ORDER BY n DESC`).all(since),
    by_ref: db.prepare(`SELECT ref, COUNT(*) AS n FROM pageviews WHERE ${sinceClause} GROUP BY ref ORDER BY n DESC LIMIT 30`).all(since),
    by_day: db.prepare(`SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n FROM pageviews WHERE ${sinceClause} GROUP BY day ORDER BY day`).all(since),
  };
}

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA_SQL } from "./schema";
import { ensurePersistentStorageSeeded, getDataDir } from "@/lib/storage";

const DATA_DIR = getDataDir();
const DB_PATH = path.join(DATA_DIR, "motormap.db");

declare global {
  // eslint-disable-next-line no-var
  var __motormapDb: Database.Database | undefined;
}

function migrateLegacyDb(db: Database.Database) {
  const row = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get() as { sql?: string } | undefined;

  if (row?.sql && row.sql.includes("'buyer'")) {
    db.pragma("foreign_keys = OFF");
    db.exec(`
      BEGIN TRANSACTION;
      CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        mobile TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('customer','business','admin')),
        google_id TEXT,
        business_kind TEXT,
        email_verified INTEGER NOT NULL DEFAULT 0,
        mobile_verified INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
        locality_id INTEGER REFERENCES localities(id) ON DELETE SET NULL,
        avatar_url TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      INSERT INTO users_new (id, name, email, mobile, password_hash, role, email_verified, mobile_verified, is_active, district_id, locality_id, avatar_url, created_at)
      SELECT id, name, email, mobile, password_hash,
             CASE WHEN role IN ('buyer','seller') THEN 'customer' WHEN role = 'dealer' THEN 'business' ELSE role END,
             email_verified, mobile_verified, is_active, district_id, locality_id, avatar_url, created_at
      FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
      COMMIT;
    `);
    db.pragma("foreign_keys = ON");
  }

  // Ensure new site_settings defaults & Vehicle Dealership business category exist
  db.prepare(
    `INSERT OR IGNORE INTO business_categories (name, slug, description, is_active)
     VALUES ('Vehicle Dealerships', 'vehicle-dealerships', 'Authorized and multi-brand vehicle showrooms for cars, bikes, EVs, commercial fleets, and tractors.', 1)`
  ).run();

  const defaultSettings: [string, string][] = [
    ["free_launch_mode", "1"],
    ["site_name", "MotorMap"],
    ["tagline", "Find. List. Connect."],
    ["support_email", "support@motormap.in"],
    ["visitor_prompt_seconds", "15"],
    [
      "announcement_text",
      "Free Tamil Nadu Launch: List vehicles, dealerships, and automotive services completely free.",
    ],
    ["facebook_url", "https://facebook.com/motormapin"],
    ["instagram_url", "https://instagram.com/motormapin"],
    ["youtube_url", "https://youtube.com/@motormapin"],
    ["linkedin_url", "https://linkedin.com/company/motormapin"],
  ];

  const insSet = db.prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)");
  for (const [k, v] of defaultSettings) {
    insSet.run(k, v);
  }
}

export function getDb(): Database.Database {
  if (!globalThis.__motormapDb) {
    ensurePersistentStorageSeeded();
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const db = new Database(DB_PATH);
    db.exec(SCHEMA_SQL);
    migrateLegacyDb(db);
    globalThis.__motormapDb = db;
  }
  return globalThis.__motormapDb;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

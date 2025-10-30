import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

import { DATABASE_PATH } from '../config';

export type SqliteDatabase = Database.Database;

let singleton: SqliteDatabase | null = null;

export function getDatabase(dbPath: string = DATABASE_PATH): SqliteDatabase {
  if (singleton) {
    return singleton;
  }

  const resolvedPath = dbPath === ':memory:' ? dbPath : path.resolve(dbPath);
  if (resolvedPath !== ':memory:') {
    const directory = path.dirname(resolvedPath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
  }

  singleton = new Database(resolvedPath);
  singleton.pragma('journal_mode = WAL');
  initializeSchema(singleton);
  return singleton;
}

export function initializeSchema(db: SqliteDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ipo_events (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      source_id TEXT NOT NULL,
      company_name TEXT NOT NULL,
      symbol TEXT NOT NULL,
      exchange TEXT,
      industry TEXT,
      status TEXT,
      currency TEXT,
      price_min REAL,
      price_max REAL,
      share_count INTEGER,
      expected_deal_size REAL,
      listing_date TEXT,
      filing_date TEXT,
      notes TEXT,
      raw_data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_ipo_source ON ipo_events(source, source_id);
    CREATE INDEX IF NOT EXISTS idx_ipo_listing_date ON ipo_events(listing_date);
    CREATE INDEX IF NOT EXISTS idx_ipo_exchange ON ipo_events(exchange);
    CREATE INDEX IF NOT EXISTS idx_ipo_industry ON ipo_events(industry);
  `);
}

export function resetSingleton(): void {
  if (singleton) {
    singleton.close();
    singleton = null;
  }
}

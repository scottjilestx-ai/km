import Database from "better-sqlite3";
import path from "path";

const DB_PATH = process.env.KM_DB_PATH || path.join(__dirname, "../../data/km.db");

export function getDb(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

export function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('article', 'video', 'post', 'paper')),
      title TEXT NOT NULL,
      url TEXT UNIQUE,
      author TEXT,
      source TEXT,
      published_at TEXT,
      raw_content TEXT,
      summary TEXT,
      key_concepts TEXT,
      business_relevance TEXT,
      tags TEXT DEFAULT '[]',
      asset_classes TEXT DEFAULT '[]',
      strategy_types TEXT DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
      title,
      raw_content,
      summary,
      key_concepts,
      business_relevance,
      tags,
      content='entries',
      content_rowid='id'
    );

    CREATE TRIGGER IF NOT EXISTS entries_ai AFTER INSERT ON entries BEGIN
      INSERT INTO entries_fts(rowid, title, raw_content, summary, key_concepts, business_relevance, tags)
      VALUES (new.id, new.title, new.raw_content, new.summary, new.key_concepts, new.business_relevance, new.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS entries_ad AFTER DELETE ON entries BEGIN
      INSERT INTO entries_fts(entries_fts, rowid, title, raw_content, summary, key_concepts, business_relevance, tags)
      VALUES ('delete', old.id, old.title, old.raw_content, old.summary, old.key_concepts, old.business_relevance, old.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS entries_au AFTER UPDATE ON entries BEGIN
      INSERT INTO entries_fts(entries_fts, rowid, title, raw_content, summary, key_concepts, business_relevance, tags)
      VALUES ('delete', old.id, old.title, old.raw_content, old.summary, old.key_concepts, old.business_relevance, old.tags);
      INSERT INTO entries_fts(rowid, title, raw_content, summary, key_concepts, business_relevance, tags)
      VALUES (new.id, new.title, new.raw_content, new.summary, new.key_concepts, new.business_relevance, new.tags);
    END;
  `);
}

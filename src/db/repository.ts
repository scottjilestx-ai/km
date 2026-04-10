import Database from "better-sqlite3";

export interface KmEntry {
  id?: number;
  type: "article" | "video" | "post" | "paper";
  title: string;
  url?: string;
  author?: string;
  source?: string;
  published_at?: string;
  raw_content?: string;
  summary?: string;
  key_concepts?: string;
  business_relevance?: string;
  tags?: string[];
  asset_classes?: string[];
  strategy_types?: string[];
  created_at?: string;
  updated_at?: string;
}

export class KmRepository {
  constructor(private db: Database.Database) {}

  insert(entry: KmEntry): number {
    const stmt = this.db.prepare(`
      INSERT INTO entries (type, title, url, author, source, published_at, raw_content, summary, key_concepts, business_relevance, tags, asset_classes, strategy_types)
      VALUES (@type, @title, @url, @author, @source, @published_at, @raw_content, @summary, @key_concepts, @business_relevance, @tags, @asset_classes, @strategy_types)
    `);
    const result = stmt.run({
      type: entry.type,
      title: entry.title,
      url: entry.url || null,
      author: entry.author || null,
      source: entry.source || null,
      published_at: entry.published_at || null,
      raw_content: entry.raw_content || null,
      summary: entry.summary || null,
      key_concepts: entry.key_concepts || null,
      business_relevance: entry.business_relevance || null,
      tags: JSON.stringify(entry.tags || []),
      asset_classes: JSON.stringify(entry.asset_classes || []),
      strategy_types: JSON.stringify(entry.strategy_types || []),
    });
    return result.lastInsertRowid as number;
  }

  getById(id: number): KmEntry | undefined {
    const row = this.db.prepare("SELECT * FROM entries WHERE id = ?").get(id) as any;
    return row ? this.deserialize(row) : undefined;
  }

  getAll(limit = 50, offset = 0): KmEntry[] {
    const rows = this.db.prepare("SELECT * FROM entries ORDER BY created_at DESC LIMIT ? OFFSET ?").all(limit, offset) as any[];
    return rows.map(this.deserialize);
  }

  search(query: string, limit = 50): KmEntry[] {
    const rows = this.db.prepare(`
      SELECT e.* FROM entries e
      JOIN entries_fts fts ON e.id = fts.rowid
      WHERE entries_fts MATCH ?
      ORDER BY rank
      LIMIT ?
    `).all(query, limit) as any[];
    return rows.map(this.deserialize);
  }

  getByType(type: string, limit = 50): KmEntry[] {
    const rows = this.db.prepare("SELECT * FROM entries WHERE type = ? ORDER BY created_at DESC LIMIT ?").all(type, limit) as any[];
    return rows.map(this.deserialize);
  }

  count(): number {
    const row = this.db.prepare("SELECT COUNT(*) as count FROM entries").get() as any;
    return row.count;
  }

  update(id: number, updates: Partial<KmEntry>): void {
    const fields: string[] = [];
    const values: any = { id };
    for (const [key, val] of Object.entries(updates)) {
      if (key === "id" || key === "created_at") continue;
      const dbKey = key;
      if (["tags", "asset_classes", "strategy_types"].includes(key)) {
        fields.push(`${dbKey} = @${dbKey}`);
        values[dbKey] = JSON.stringify(val);
      } else {
        fields.push(`${dbKey} = @${dbKey}`);
        values[dbKey] = val;
      }
    }
    fields.push("updated_at = datetime('now')");
    this.db.prepare(`UPDATE entries SET ${fields.join(", ")} WHERE id = @id`).run(values);
  }

  private deserialize(row: any): KmEntry {
    return {
      ...row,
      tags: JSON.parse(row.tags || "[]"),
      asset_classes: JSON.parse(row.asset_classes || "[]"),
      strategy_types: JSON.parse(row.strategy_types || "[]"),
    };
  }
}

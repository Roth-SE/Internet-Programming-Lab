import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { SCHEMA } from './schema.js';
import { seed } from './seed.js';

export interface DatabaseOptions {
  books: number;
  indexes: readonly string[];
  logQueries?: boolean;
}

// A small wrapper around SQLite (built into Node 24: nothing to install).
// Every query goes through all(), get() or run(), so we can count them.
export class Database {
  private readonly sqlite = new DatabaseSync(':memory:');
  // How many queries were sent since the start. The API puts the number for
  // each request in the X-Query-Count response header.
  queryCount = 0;

  constructor(private readonly options: DatabaseOptions) {
    this.sqlite.exec(SCHEMA);
    seed(this.sqlite, options.books);
    for (const sql of options.indexes) this.sqlite.exec(sql);
    // Gives SQLite statistics about the tables, so it can choose its indexes well
    this.sqlite.exec('ANALYZE');
  }

  // Every row of the result
  all<T>(sql: string, ...params: SQLInputValue[]): T[] {
    this.count(sql, params);
    return this.sqlite.prepare(sql).all(...params) as T[];
  }

  // The first row of the result, or undefined
  get<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
    this.count(sql, params);
    return this.sqlite.prepare(sql).get(...params) as T | undefined;
  }

  // INSERT, UPDATE or DELETE
  run(sql: string, ...params: SQLInputValue[]): { lastInsertRowid: number } {
    this.count(sql, params);
    const result = this.sqlite.prepare(sql).run(...params);
    return { lastInsertRowid: Number(result.lastInsertRowid) };
  }

  // How SQLite will run a query, without running it. Used by npm run explain and the tests.
  plan(sql: string, ...params: SQLInputValue[]): string[] {
    const rows = this.sqlite
      .prepare(`EXPLAIN QUERY PLAN ${sql}`)
      .all(...params) as { detail: string }[];
    return rows.map((r) => r.detail);
  }

  close(): void {
    this.sqlite.close();
  }

  private count(sql: string, params: SQLInputValue[]) {
    this.queryCount++;
    if (this.options.logQueries) {
      const oneLine = sql.replace(/\s+/g, ' ').trim();
      console.log(`[sql #${this.queryCount}] ${oneLine}`, params.length ? params : '');
    }
  }
}

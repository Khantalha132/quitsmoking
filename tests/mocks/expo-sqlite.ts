import { DatabaseSync } from "node:sqlite";

type SqlParameter = string | number | null | Uint8Array;

class TestSQLiteDatabase {
  private readonly database = new DatabaseSync(":memory:");

  async execAsync(source: string): Promise<void> {
    this.database.exec(source);
  }

  async runAsync(source: string, ...params: unknown[]): Promise<unknown> {
    const values = normalizeParams(params);
    return this.database.prepare(source).run(...(values as SqlParameter[]));
  }

  async getFirstAsync<T>(source: string, ...params: unknown[]): Promise<T | null> {
    const row = this.database.prepare(source).get(...(normalizeParams(params) as SqlParameter[]));
    return (row as T | undefined) ?? null;
  }

  async getAllAsync<T>(source: string, ...params: unknown[]): Promise<T[]> {
    return this.database
      .prepare(source)
      .all(...(normalizeParams(params) as SqlParameter[])) as T[];
  }

  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    this.database.exec("BEGIN;");
    try {
      await task();
      this.database.exec("COMMIT;");
    } catch (error) {
      this.database.exec("ROLLBACK;");
      throw error;
    }
  }

  resetTestData(): void {
    this.database.exec("PRAGMA foreign_keys = OFF;");
    try {
      const tables = this.database
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%';")
        .all() as { name: string }[];
      for (const { name } of tables) {
        const escapedName = name.replace(/"/g, '""');
        this.database.exec(`DELETE FROM "${escapedName}";`);
      }
    } finally {
      this.database.exec("PRAGMA foreign_keys = ON;");
    }
  }
}

function normalizeParams(params: unknown[]): unknown[] {
  return params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
}

const database = new TestSQLiteDatabase();

export async function openDatabaseAsync(): Promise<TestSQLiteDatabase> {
  return database;
}

export function resetTestDatabase(): void {
  database.resetTestData();
}

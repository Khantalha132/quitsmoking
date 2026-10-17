import * as SQLite from "expo-sqlite";

let dbInstance: SQLite.SQLiteDatabase | null = null;
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Returns a singleton SQLite connection, opening and migrating the database
 * on first access. All persistence is local-first: the app must be fully
 * usable with this connection alone, with zero network dependency.
 */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  // Memoise the in-flight open so concurrent callers (e.g. Promise.all in
  // getDashboardStats) share one connection and one migration run instead
  // of each opening its own handle and racing the schema migration.
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync("quitsmoking.db");
      await db.execAsync("PRAGMA journal_mode = WAL;");
      await migrate(db);
      await db.execAsync("PRAGMA foreign_keys = ON;");
      dbInstance = db;
      return db;
    })().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

const SCHEMA_VERSION = 5;

interface TableInfoRow {
  name: string;
}

async function tableExists(db: SQLite.SQLiteDatabase, table: string): Promise<boolean> {
  const row = await db.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?;",
    [table]
  );
  return !!row;
}

async function columnExists(
  db: SQLite.SQLiteDatabase,
  table: string,
  column: string
): Promise<boolean> {
  const cols = await db.getAllAsync<TableInfoRow>(`PRAGMA table_info(${table});`);
  return cols.some((c) => c.name === column);
}

async function addColumnIfMissing(
  db: SQLite.SQLiteDatabase,
  table: string,
  column: string,
  sqlType: string
): Promise<void> {
  if (!(await tableExists(db, table))) return;
  if (await columnExists(db, table, column)) return;
  await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${sqlType};`);
}

async function readUserVersion(db: SQLite.SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<Record<string, number>>("PRAGMA user_version;");
  if (!row) return 0;
  if (typeof row.user_version === "number") return row.user_version;
  const first = Object.values(row)[0];
  return typeof first === "number" ? first : 0;
}

async function setUserVersion(db: SQLite.SQLiteDatabase, version: number): Promise<void> {
  await db.execAsync(`PRAGMA user_version = ${version};`);
}

async function createSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT,
      email TEXT,
      phone TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'none',
      created_at TEXT NOT NULL,
      is_premium INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS smoking_profiles (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      cigarettes_per_day REAL NOT NULL,
      pack_cost REAL NOT NULL,
      cigarettes_per_pack INTEGER NOT NULL,
      smoking_years REAL NOT NULL,
      quit_method TEXT NOT NULL,
      motivations TEXT NOT NULL DEFAULT '[]',
      currency TEXT NOT NULL DEFAULT 'USD',
      previous_quit_attempts INTEGER NOT NULL DEFAULT 0,
      primary_triggers TEXT NOT NULL DEFAULT '[]',
      daily_motivation_goal TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS quit_plans (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      quit_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS cigarette_logs (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      trigger TEXT NOT NULL,
      location TEXT,
      mood TEXT,
      notes TEXT,
      is_relapse INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS craving_logs (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      intensity INTEGER NOT NULL,
      outcome TEXT NOT NULL,
      technique_used TEXT,
      trigger TEXT,
      mood TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS relapses (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      trigger TEXT NOT NULL,
      notes TEXT,
      streak_length_at_relapse_seconds INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY NOT NULL,
      key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT NOT NULL,
      threshold REAL NOT NULL,
      unlocked_at TEXT
    );

    CREATE TABLE IF NOT EXISTS journal_entries (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      mood TEXT,
      tags TEXT NOT NULL DEFAULT '[]',
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS notification_settings (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      morning_motivation_enabled INTEGER NOT NULL DEFAULT 1,
      morning_motivation_time TEXT NOT NULL DEFAULT '08:00',
      craving_reminder_enabled INTEGER NOT NULL DEFAULT 1,
      milestone_alerts_enabled INTEGER NOT NULL DEFAULT 1,
      savings_alerts_enabled INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS savings_goals (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      target_amount REAL NOT NULL,
      created_at TEXT NOT NULL,
      achieved_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS user_goals (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      target_value REAL NOT NULL,
      target_date TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT,
      reminder_time TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS key_value_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_cigarette_logs_ts ON cigarette_logs(timestamp);
    CREATE INDEX IF NOT EXISTS idx_craving_logs_ts ON craving_logs(timestamp);
    CREATE INDEX IF NOT EXISTS idx_journal_created ON journal_entries(created_at);
  `);
}

async function deleteOrphanRows(db: SQLite.SQLiteDatabase): Promise<void> {
  const orphans = await db.getAllAsync<{ table: string; rowid: number }>(
    "PRAGMA foreign_key_check;"
  );
  for (const o of orphans) {
    if (!/^[a-z_]+$/.test(o.table)) continue;
    await db.runAsync(`DELETE FROM ${o.table} WHERE rowid = ?;`, [o.rowid]);
  }
}

async function migrate(db: SQLite.SQLiteDatabase) {
  // Schema changes must run with FKs off. SQLite (and some ALTER
  // implementations) otherwise throw "FOREIGN KEY constraint failed"
  // while adding columns or rebuilding tables that already have rows.
  await db.execAsync("PRAGMA foreign_keys = OFF;");

  const currentVersion = await readUserVersion(db);

  if (currentVersion < 1) {
    await createSchema(db);
    await setUserVersion(db, 1);
  } else if (!(await tableExists(db, "users"))) {
    await createSchema(db);
  }

  if (currentVersion < 2) {
    await addColumnIfMissing(
      db,
      "smoking_profiles",
      "previous_quit_attempts",
      "INTEGER NOT NULL DEFAULT 0"
    );
    await addColumnIfMissing(
      db,
      "smoking_profiles",
      "primary_triggers",
      "TEXT NOT NULL DEFAULT '[]'"
    );
    await addColumnIfMissing(db, "smoking_profiles", "daily_motivation_goal", "TEXT");
    await setUserVersion(db, 2);
  }

  if (currentVersion < 3) {
    await addColumnIfMissing(db, "craving_logs", "mood", "TEXT");
    await setUserVersion(db, 3);
  }

  if (currentVersion < 4) {
    await addColumnIfMissing(db, "journal_entries", "tags", "TEXT NOT NULL DEFAULT '[]'");
    await setUserVersion(db, 4);
  }

  if (currentVersion < 5) {
    await addColumnIfMissing(db, "users", "phone", "TEXT");
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_goals (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        target_value REAL NOT NULL,
        target_date TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        completed_at TEXT,
        reminder_time TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `);
    // Migrate existing savings_goals into user_goals
    try {
      const rows = await db.getAllAsync<{
        id: string; user_id: string; title: string; target_amount: number; created_at: string; achieved_at: string | null;
      }>("SELECT * FROM savings_goals;");
      for (const r of rows) {
        await db.runAsync(
          `INSERT OR IGNORE INTO user_goals
            (id, user_id, type, title, target_value, target_date, status, created_at, updated_at, completed_at, reminder_time)
           VALUES (?, ?, 'money_saved', ?, ?, NULL, ?, ?, ?, ?, NULL);`,
          [
            r.id,
            r.user_id,
            r.title,
            r.target_amount,
            r.achieved_at ? "completed" : "active",
            r.created_at,
            r.created_at,
            r.achieved_at,
          ]
        );
      }
    } catch { /* savings_goals may be empty */ }
    await setUserVersion(db, 5);
  }

  // Catch-up: DBs that already report version 4 but were created before
  // these columns existed, or crashed between ALTER and user_version.
  await addColumnIfMissing(
    db,
    "smoking_profiles",
    "previous_quit_attempts",
    "INTEGER NOT NULL DEFAULT 0"
  );
  await addColumnIfMissing(
    db,
    "smoking_profiles",
    "primary_triggers",
    "TEXT NOT NULL DEFAULT '[]'"
  );
  await addColumnIfMissing(db, "smoking_profiles", "daily_motivation_goal", "TEXT");
  await addColumnIfMissing(db, "craving_logs", "mood", "TEXT");
  await addColumnIfMissing(db, "journal_entries", "tags", "TEXT NOT NULL DEFAULT '[]'");

  await deleteOrphanRows(db);
  await setUserVersion(db, SCHEMA_VERSION);
}

const CHILD_TABLES = [
  "cigarette_logs",
  "craving_logs",
  "relapses",
  "journal_entries",
  "notification_settings",
  "savings_goals",
  "user_goals",
  "quit_plans",
  "smoking_profiles",
  "achievements",
  "key_value_settings",
] as const;

/** Test/dev helper and Settings "Reset progress": wipe logs, keep the user row. */
export async function resetDatabase(): Promise<void> {
  const db = await getDb();
  await db.execAsync("PRAGMA foreign_keys = OFF;");
  try {
    for (const t of CHILD_TABLES) {
      await db.execAsync(`DELETE FROM ${t};`);
    }
  } finally {
    await db.execAsync("PRAGMA foreign_keys = ON;");
  }
}

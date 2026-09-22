import { getDb } from "./client";

/**
 * Simple key-value store for app-wide settings that aren't tied to a
 * specific user row (theme preference, onboarding-complete flag, etc).
 * Sensitive values (auth tokens) must NOT go here — use secureStore.ts instead.
 */
export async function getSetting<T = string>(key: string): Promise<T | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM key_value_settings WHERE key = ?;",
    [key]
  );
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return row.value as unknown as T;
  }
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  const serialized = JSON.stringify(value);
  await db.runAsync(
    `INSERT INTO key_value_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
    [key, serialized]
  );
}

export async function deleteSetting(key: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM key_value_settings WHERE key = ?;", [key]);
}

import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { User } from "../../types/models";

interface UserRow {
  id: string;
  name: string | null;
  email: string | null;
  auth_provider: User["authProvider"];
  created_at: string;
  is_premium: number;
}

function fromRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    authProvider: row.auth_provider,
    createdAt: row.created_at,
    isPremium: !!row.is_premium,
  };
}

/**
 * The app supports a single local "profile" (no forced multi-account
 * complexity offline). getOrCreateLocalUser guarantees a row exists so
 * every other repository can foreign-key against it, even for users who
 * never register an account.
 */
export async function getOrCreateLocalUser(): Promise<User> {
  const db = await getDb();
  const existing = await db.getFirstAsync<UserRow>("SELECT * FROM users LIMIT 1;");
  if (existing) return fromRow(existing);

  const id = generateId();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO users (id, name, email, auth_provider, created_at, is_premium)
     VALUES (?, NULL, NULL, 'none', ?, 0);`,
    [id, createdAt]
  );
  return { id, name: null, email: null, authProvider: "none", createdAt, isPremium: false };
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<User, "name" | "email" | "authProvider" | "isPremium">>
): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (patch.name !== undefined) {
    fields.push("name = ?");
    values.push(patch.name);
  }
  if (patch.email !== undefined) {
    fields.push("email = ?");
    values.push(patch.email);
  }
  if (patch.authProvider !== undefined) {
    fields.push("auth_provider = ?");
    values.push(patch.authProvider);
  }
  if (patch.isPremium !== undefined) {
    fields.push("is_premium = ?");
    values.push(patch.isPremium ? 1 : 0);
  }
  if (fields.length === 0) return;

  values.push(id);
  await db.runAsync(`UPDATE users SET ${fields.join(", ")} WHERE id = ?;`, values);
}

export async function deleteAllUserData(): Promise<void> {
  const db = await getDb();
  await db.execAsync("PRAGMA foreign_keys = OFF;");
  try {
    await db.execAsync(`
      DELETE FROM cigarette_logs;
      DELETE FROM craving_logs;
      DELETE FROM relapses;
      DELETE FROM journal_entries;
      DELETE FROM savings_goals;
      DELETE FROM notification_settings;
      DELETE FROM quit_plans;
      DELETE FROM smoking_profiles;
      DELETE FROM achievements;
      DELETE FROM key_value_settings;
      DELETE FROM users;
    `);
  } finally {
    await db.execAsync("PRAGMA foreign_keys = ON;");
  }
}

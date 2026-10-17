import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { QuitPlan } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  quit_date: string;
  created_at: string;
  active: number;
}

function fromRow(row: Row): QuitPlan {
  return {
    id: row.id,
    userId: row.user_id,
    quitDate: row.quit_date,
    createdAt: row.created_at,
    active: !!row.active,
  };
}

/** Returns the currently active quit plan, if any. */
export async function getActiveQuitPlan(userId: string): Promise<QuitPlan | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>(
    "SELECT * FROM quit_plans WHERE user_id = ? AND active = 1 ORDER BY created_at DESC LIMIT 1;",
    [userId]
  );
  return row ? fromRow(row) : null;
}

export async function getBestStreakSeconds(userId: string): Promise<number> {
  const db = await getDb();
  // Best streak = max of (each past plan's duration until it was deactivated
  // by a relapse) vs the current active plan's duration so far.
  const relapses = await db.getAllAsync<{ streak_length_at_relapse_seconds: number }>(
    "SELECT streak_length_at_relapse_seconds FROM relapses WHERE user_id = ?;",
    [userId]
  );
  const past = relapses.map((r) => r.streak_length_at_relapse_seconds);
  const active = await getActiveQuitPlan(userId);
  const activeSeconds = active
    ? Math.max(0, (Date.now() - new Date(active.quitDate).getTime()) / 1000)
    : 0;
  return Math.max(0, ...past, activeSeconds);
}

/**
 * Creates a brand-new active quit plan (used both for the initial
 * onboarding quit date, and for "Start Fresh" after a relapse). Any
 * previously active plan is deactivated but never deleted, preserving
 * historical streak data.
 */
export async function startNewQuitPlan(userId: string, quitDate: string): Promise<QuitPlan> {
  const db = await getDb();
  const id = generateId();
  const createdAt = new Date().toISOString();
  // Deactivate + insert atomically so a crash in between can never leave
  // the user with zero active plans (which would blank the dashboard).
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE quit_plans SET active = 0 WHERE user_id = ? AND active = 1;", [
      userId,
    ]);
    await db.runAsync(
      `INSERT INTO quit_plans (id, user_id, quit_date, created_at, active) VALUES (?, ?, ?, ?, 1);`,
      [id, userId, quitDate, createdAt]
    );
  });
  return { id, userId, quitDate, createdAt, active: true };
}

export async function getAllQuitPlans(userId: string): Promise<QuitPlan[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM quit_plans WHERE user_id = ? ORDER BY created_at DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

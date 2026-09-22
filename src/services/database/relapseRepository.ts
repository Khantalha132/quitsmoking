import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { Relapse, Trigger } from "../../types/models";
import { getActiveQuitPlan, startNewQuitPlan } from "./quitPlanRepository";
import { addCigaretteLog } from "./cigaretteLogRepository";

interface Row {
  id: string;
  user_id: string;
  timestamp: string;
  trigger: Trigger;
  notes: string | null;
  streak_length_at_relapse_seconds: number;
}

function fromRow(row: Row): Relapse {
  return {
    id: row.id,
    userId: row.user_id,
    timestamp: row.timestamp,
    trigger: row.trigger,
    notes: row.notes,
    streakLengthAtRelapseSeconds: row.streak_length_at_relapse_seconds,
  };
}

/**
 * Records a relapse ("I Smoked"), logs the cigarette itself for the
 * lifetime "cigarettes smoked" count, and starts a fresh quit plan.
 * Crucially this NEVER deletes past logs — total cigarettes avoided,
 * total smoke-free time, and best-streak all remain intact because they
 * are derived from the full historical log, not reset counters.
 */
export async function recordRelapse(
  userId: string,
  trigger: Trigger,
  notes: string | null
): Promise<Relapse> {
  const db = await getDb();
  const activePlan = await getActiveQuitPlan(userId);
  const streakSeconds = activePlan
    ? Math.max(0, (Date.now() - new Date(activePlan.quitDate).getTime()) / 1000)
    : 0;

  const id = generateId();
  const timestamp = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO relapses (id, user_id, timestamp, trigger, notes, streak_length_at_relapse_seconds)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [id, userId, timestamp, trigger, notes, Math.round(streakSeconds)]
  );

  await addCigaretteLog(userId, {
    timestamp,
    trigger,
    location: null,
    mood: null,
    notes,
    isRelapse: true,
  });

  return {
    id,
    userId,
    timestamp,
    trigger,
    notes,
    streakLengthAtRelapseSeconds: Math.round(streakSeconds),
  };
}

/** "Start Fresh" — begins a new quit-date clock without touching history. */
export async function startFresh(userId: string): Promise<void> {
  await startNewQuitPlan(userId, new Date().toISOString());
}

export async function getRelapseHistory(userId: string): Promise<Relapse[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM relapses WHERE user_id = ? ORDER BY timestamp DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function getRelapseCount(
  userId: string,
  range?: { from: string; to: string }
): Promise<number> {
  const db = await getDb();
  if (range) {
    const row = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM relapses WHERE user_id = ? AND timestamp BETWEEN ? AND ?;",
      [userId, range.from, range.to]
    );
    return row?.count ?? 0;
  }
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM relapses WHERE user_id = ?;",
    [userId]
  );
  return row?.count ?? 0;
}

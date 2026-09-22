import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { CravingLog } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  timestamp: string;
  intensity: number;
  outcome: CravingLog["outcome"];
  technique_used: string | null;
  trigger: CravingLog["trigger"];
  mood: CravingLog["mood"];
}

function fromRow(row: Row): CravingLog {
  return {
    id: row.id,
    userId: row.user_id,
    timestamp: row.timestamp,
    intensity: row.intensity as CravingLog["intensity"],
    outcome: row.outcome,
    techniqueUsed: row.technique_used,
    trigger: row.trigger,
    mood: row.mood ?? null,
  };
}

export async function addCravingLog(
  userId: string,
  data: Omit<CravingLog, "id" | "userId">
): Promise<CravingLog> {
  const db = await getDb();
  const id = generateId();
  await db.runAsync(
    `INSERT INTO craving_logs (id, user_id, timestamp, intensity, outcome, technique_used, trigger, mood)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [id, userId, data.timestamp, data.intensity, data.outcome, data.techniqueUsed, data.trigger, data.mood]
  );
  return { id, userId, ...data };
}

export async function getCravingLogs(
  userId: string,
  range?: { from: string; to: string }
): Promise<CravingLog[]> {
  const db = await getDb();
  if (range) {
    const rows = await db.getAllAsync<Row>(
      "SELECT * FROM craving_logs WHERE user_id = ? AND timestamp BETWEEN ? AND ? ORDER BY timestamp DESC;",
      [userId, range.from, range.to]
    );
    return rows.map(fromRow);
  }
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM craving_logs WHERE user_id = ? ORDER BY timestamp DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function getTodayCravingCount(userId: string): Promise<number> {
  const db = await getDb();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM craving_logs WHERE user_id = ? AND timestamp >= ?;",
    [userId, startOfDay.toISOString()]
  );
  return row?.count ?? 0;
}

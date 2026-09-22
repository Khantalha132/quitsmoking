import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { CigaretteLog } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  timestamp: string;
  trigger: CigaretteLog["trigger"];
  location: string | null;
  mood: CigaretteLog["mood"];
  notes: string | null;
  is_relapse: number;
}

function fromRow(row: Row): CigaretteLog {
  return {
    id: row.id,
    userId: row.user_id,
    timestamp: row.timestamp,
    trigger: row.trigger,
    location: row.location,
    mood: row.mood,
    notes: row.notes,
    isRelapse: !!row.is_relapse,
  };
}

export async function addCigaretteLog(
  userId: string,
  data: Omit<CigaretteLog, "id" | "userId">
): Promise<CigaretteLog> {
  const db = await getDb();
  const id = generateId();
  await db.runAsync(
    `INSERT INTO cigarette_logs (id, user_id, timestamp, trigger, location, mood, notes, is_relapse)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      id,
      userId,
      data.timestamp,
      data.trigger,
      data.location,
      data.mood,
      data.notes,
      data.isRelapse ? 1 : 0,
    ]
  );
  return { id, userId, ...data };
}

export async function getCigaretteLogs(
  userId: string,
  range?: { from: string; to: string }
): Promise<CigaretteLog[]> {
  const db = await getDb();
  if (range) {
    const rows = await db.getAllAsync<Row>(
      "SELECT * FROM cigarette_logs WHERE user_id = ? AND timestamp BETWEEN ? AND ? ORDER BY timestamp DESC;",
      [userId, range.from, range.to]
    );
    return rows.map(fromRow);
  }
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM cigarette_logs WHERE user_id = ? ORDER BY timestamp DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function deleteCigaretteLog(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM cigarette_logs WHERE id = ?;", [id]);
}

import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { SavingsGoal } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  created_at: string;
  achieved_at: string | null;
}

function fromRow(row: Row): SavingsGoal {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    targetAmount: row.target_amount,
    createdAt: row.created_at,
    achievedAt: row.achieved_at,
  };
}

export async function createSavingsGoal(
  userId: string,
  title: string,
  targetAmount: number
): Promise<SavingsGoal> {
  const db = await getDb();
  const id = generateId();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO savings_goals (id, user_id, title, target_amount, created_at, achieved_at)
     VALUES (?, ?, ?, ?, ?, NULL);`,
    [id, userId, title, targetAmount, createdAt]
  );
  return { id, userId, title, targetAmount, createdAt, achievedAt: null };
}

export async function getSavingsGoals(userId: string): Promise<SavingsGoal[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function updateSavingsGoal(
  id: string,
  title: string,
  targetAmount: number
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    "UPDATE savings_goals SET title = ?, target_amount = ? WHERE id = ?;",
    [title, targetAmount, id]
  );
}

export async function markGoalAchievedIfNeeded(goal: SavingsGoal, currentSaved: number) {
  if (goal.achievedAt || currentSaved < goal.targetAmount) return;
  const db = await getDb();
  await db.runAsync("UPDATE savings_goals SET achieved_at = ? WHERE id = ?;", [
    new Date().toISOString(),
    goal.id,
  ]);
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM savings_goals WHERE id = ?;", [id]);
}

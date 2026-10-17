import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { GoalStatus, GoalType, UserGoal } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  type: GoalType;
  title: string;
  target_value: number;
  target_date: string | null;
  status: GoalStatus;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  reminder_time: string | null;
}

function fromRow(row: Row): UserGoal {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    targetValue: row.target_value,
    targetDate: row.target_date,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
    reminderTime: row.reminder_time,
  };
}

export interface CreateGoalInput {
  type: GoalType;
  title: string;
  targetValue: number;
  targetDate?: string | null;
  reminderTime?: string | null;
}

export async function createGoal(userId: string, input: CreateGoalInput): Promise<UserGoal> {
  const db = await getDb();
  const id = generateId();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO user_goals
      (id, user_id, type, title, target_value, target_date, status, created_at, updated_at, completed_at, reminder_time)
     VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, NULL, ?);`,
    [
      id,
      userId,
      input.type,
      input.title.trim(),
      input.targetValue,
      input.targetDate ?? null,
      now,
      now,
      input.reminderTime ?? null,
    ]
  );
  return {
    id,
    userId,
    type: input.type,
    title: input.title.trim(),
    targetValue: input.targetValue,
    targetDate: input.targetDate ?? null,
    status: "active",
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    reminderTime: input.reminderTime ?? null,
  };
}

export async function getGoals(
  userId: string,
  opts?: { status?: GoalStatus | "all" }
): Promise<UserGoal[]> {
  const db = await getDb();
  if (opts?.status && opts.status !== "all") {
    const rows = await db.getAllAsync<Row>(
      "SELECT * FROM user_goals WHERE user_id = ? AND status = ? ORDER BY created_at DESC;",
      [userId, opts.status]
    );
    return rows.map(fromRow);
  }
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM user_goals WHERE user_id = ? ORDER BY created_at DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function getGoalById(id: string): Promise<UserGoal | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>("SELECT * FROM user_goals WHERE id = ?;", [id]);
  return row ? fromRow(row) : null;
}

export async function updateGoal(
  id: string,
  patch: Partial<
    Pick<UserGoal, "title" | "targetValue" | "targetDate" | "status" | "reminderTime" | "type">
  >
): Promise<void> {
  const db = await getDb();
  const fields: string[] = ["updated_at = ?"];
  const values: (string | number | null)[] = [new Date().toISOString()];

  if (patch.title !== undefined) {
    fields.push("title = ?");
    values.push(patch.title.trim());
  }
  if (patch.targetValue !== undefined) {
    fields.push("target_value = ?");
    values.push(patch.targetValue);
  }
  if (patch.targetDate !== undefined) {
    fields.push("target_date = ?");
    values.push(patch.targetDate);
  }
  if (patch.status !== undefined) {
    fields.push("status = ?");
    values.push(patch.status);
    // Keep completed_at in sync: set on completion, clear on resume/pause.
    fields.push("completed_at = ?");
    values.push(patch.status === "completed" ? new Date().toISOString() : null);
  }
  if (patch.reminderTime !== undefined) {
    fields.push("reminder_time = ?");
    values.push(patch.reminderTime);
  }
  if (patch.type !== undefined) {
    fields.push("type = ?");
    values.push(patch.type);
  }

  values.push(id);
  await db.runAsync(`UPDATE user_goals SET ${fields.join(", ")} WHERE id = ?;`, values);
}

export async function setGoalStatus(id: string, status: GoalStatus): Promise<void> {
  await updateGoal(id, { status });
}

export async function deleteGoal(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM user_goals WHERE id = ?;", [id]);
}

/** Progress helpers based on live dashboard stats */
export function getGoalProgress(
  goal: UserGoal,
  stats: {
    moneySavedTotal: number;
    currentStreakDays: number;
    cigarettesAvoided: number;
  }
): { current: number; percent: number; remaining: number; isComplete: boolean } {
  let current = 0;
  switch (goal.type) {
    case "money_saved":
      current = stats.moneySavedTotal;
      break;
    case "smoke_free_days":
    case "quit_completely":
      current = stats.currentStreakDays;
      break;
    case "cigarettes_avoided":
    case "reduce_cigarettes":
      current = stats.cigarettesAvoided;
      break;
    default:
      current = Math.min(stats.currentStreakDays, goal.targetValue);
  }
  const target = goal.targetValue > 0 ? goal.targetValue : 1;
  const percent = Math.min(100, Math.round((current / target) * 1000) / 10);
  const remaining = Math.max(0, Math.round((target - current) * 100) / 100);
  const isComplete = goal.status === "completed" || current >= target;
  return { current, percent, remaining, isComplete };
}

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  quit_completely: "Quit completely",
  reduce_cigarettes: "Reduce cigarettes",
  money_saved: "Money saved",
  smoke_free_days: "Smoke-free days",
  cigarettes_avoided: "Cigarettes avoided",
  custom: "Custom goal",
};

export const GOAL_PRESETS: { type: GoalType; title: string; targetValue: number }[] = [
  { type: "quit_completely", title: "Quit smoking completely", targetValue: 30 },
  { type: "smoke_free_days", title: "7 smoke-free days", targetValue: 7 },
  { type: "smoke_free_days", title: "30 smoke-free days", targetValue: 30 },
  { type: "money_saved", title: "Save $100", targetValue: 100 },
  { type: "money_saved", title: "Save $500", targetValue: 500 },
  { type: "cigarettes_avoided", title: "Avoid 100 cigarettes", targetValue: 100 },
  { type: "cigarettes_avoided", title: "Avoid 500 cigarettes", targetValue: 500 },
];

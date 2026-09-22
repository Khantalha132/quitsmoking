import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { SmokingProfile } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  cigarettes_per_day: number;
  pack_cost: number;
  cigarettes_per_pack: number;
  smoking_years: number;
  quit_method: SmokingProfile["quitMethod"];
  motivations: string;
  currency: SmokingProfile["currency"];
  previous_quit_attempts: number;
  primary_triggers: string;
  daily_motivation_goal: string | null;
}

function fromRow(row: Row): SmokingProfile {
  return {
    id: row.id,
    userId: row.user_id,
    cigarettesPerDay: row.cigarettes_per_day,
    packCost: row.pack_cost,
    cigarettesPerPack: row.cigarettes_per_pack,
    smokingYears: row.smoking_years,
    quitMethod: row.quit_method,
    motivations: JSON.parse(row.motivations || "[]"),
    currency: row.currency,
    previousQuitAttempts: row.previous_quit_attempts ?? 0,
    primaryTriggers: JSON.parse(row.primary_triggers || "[]"),
    dailyMotivationGoal: row.daily_motivation_goal,
  };
}

export async function getSmokingProfile(userId: string): Promise<SmokingProfile | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>(
    "SELECT * FROM smoking_profiles WHERE user_id = ? LIMIT 1;",
    [userId]
  );
  return row ? fromRow(row) : null;
}

export async function upsertSmokingProfile(
  userId: string,
  data: Omit<SmokingProfile, "id" | "userId">
): Promise<SmokingProfile> {
  const db = await getDb();
  const existing = await getSmokingProfile(userId);
  const id = existing?.id ?? generateId();

  await db.runAsync(
    `INSERT INTO smoking_profiles
      (id, user_id, cigarettes_per_day, pack_cost, cigarettes_per_pack, smoking_years, quit_method, motivations, currency, previous_quit_attempts, primary_triggers, daily_motivation_goal)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       cigarettes_per_day = excluded.cigarettes_per_day,
       pack_cost = excluded.pack_cost,
       cigarettes_per_pack = excluded.cigarettes_per_pack,
       smoking_years = excluded.smoking_years,
       quit_method = excluded.quit_method,
       motivations = excluded.motivations,
       currency = excluded.currency,
       previous_quit_attempts = excluded.previous_quit_attempts,
       primary_triggers = excluded.primary_triggers,
       daily_motivation_goal = excluded.daily_motivation_goal;`,
    [
      id,
      userId,
      data.cigarettesPerDay,
      data.packCost,
      data.cigarettesPerPack,
      data.smokingYears,
      data.quitMethod,
      JSON.stringify(data.motivations),
      data.currency,
      data.previousQuitAttempts,
      JSON.stringify(data.primaryTriggers),
      data.dailyMotivationGoal,
    ]
  );

  return { id, userId, ...data };
}

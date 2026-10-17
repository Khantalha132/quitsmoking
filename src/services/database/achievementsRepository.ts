import { getDb } from "./client";
import { generateId } from "../../utils/id";
import { ACHIEVEMENT_DEFINITIONS, evaluateAchievements } from "../../constants/achievements";
import type { Achievement } from "../../types/models";

interface Row {
  id: string;
  key: string;
  title: string;
  description: string;
  category: Achievement["category"];
  icon: string;
  threshold: number;
  unlocked_at: string | null;
}

function fromRow(row: Row): Achievement {
  return {
    id: row.id,
    key: row.key,
    title: row.title,
    description: row.description,
    category: row.category,
    icon: row.icon,
    threshold: row.threshold,
    unlockedAt: row.unlocked_at,
  };
}

/** Ensures every static achievement definition has a corresponding row. */
let seedPromise: Promise<void> | null = null;

/** Call after wiping the achievements table so the next read re-seeds it. */
export function resetAchievementsSeedCache(): void {
  seedPromise = null;
}

export async function ensureAchievementsSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      for (const def of ACHIEVEMENT_DEFINITIONS) {
        await db.runAsync(
          `INSERT OR IGNORE INTO achievements (id, key, title, description, category, icon, threshold, unlocked_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, NULL);`,
          [generateId(), def.key, def.title, def.description, def.category, def.icon, def.threshold]
        );
      }
    });
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

export async function getAllAchievements(): Promise<Achievement[]> {
  await ensureAchievementsSeeded();
  const db = await getDb();
  const rows = await db.getAllAsync<Row>("SELECT * FROM achievements ORDER BY threshold ASC;");
  return rows.map(fromRow);
}

/**
 * Recomputes unlock state from current stats and persists any newly
 * unlocked achievements. Returns the list of achievement keys that were
 * newly unlocked by this call (useful for celebratory notifications/UI).
 */
export async function syncAchievements(stats: {
  currentStreakDays: number;
  bestStreakDays: number;
  cigarettesAvoided: number;
  totalMoneySaved: number;
}): Promise<string[]> {
  await ensureAchievementsSeeded();
  const db = await getDb();
  const progress = evaluateAchievements(stats);
  const newlyUnlocked: string[] = [];

  for (const p of progress) {
    if (!p.unlocked) continue;
    const row = await db.getFirstAsync<{ unlocked_at: string | null }>(
      "SELECT unlocked_at FROM achievements WHERE key = ?;",
      [p.key]
    );
    if (row && !row.unlocked_at) {
      await db.runAsync("UPDATE achievements SET unlocked_at = ? WHERE key = ?;", [
        new Date().toISOString(),
        p.key,
      ]);
      newlyUnlocked.push(p.key);
    }
  }
  return newlyUnlocked;
}

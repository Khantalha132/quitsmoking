export interface QuitLevel {
  key: "beginner" | "fighter" | "strong" | "champion" | "smoke_free";
  title: string;
  minStreakDays: number;
}

/**
 * Levels are based on BEST streak, not current streak — a relapse
 * should never demote a user below a level they've already earned.
 * This mirrors the same "never destroy progress" principle already
 * applied to achievements and historical stats elsewhere in the app.
 */
export const QUIT_LEVELS: QuitLevel[] = [
  { key: "beginner", title: "Beginner", minStreakDays: 0 },
  { key: "fighter", title: "Fighter", minStreakDays: 3 },
  { key: "strong", title: "Strong", minStreakDays: 14 },
  { key: "champion", title: "Champion", minStreakDays: 30 },
  { key: "smoke_free", title: "Smoke-Free", minStreakDays: 90 },
];

export function getLevelForStreak(bestStreakDays: number): QuitLevel {
  let current = QUIT_LEVELS[0];
  for (const level of QUIT_LEVELS) {
    if (bestStreakDays >= level.minStreakDays) {
      current = level;
    }
  }
  return current;
}

/** Returns the next level to reach, or null if already at the highest level. */
export function getNextLevel(bestStreakDays: number): QuitLevel | null {
  const next = QUIT_LEVELS.find((l) => bestStreakDays < l.minStreakDays);
  return next ?? null;
}

/** Progress (0-100) toward the next level, or 100 if already at the highest level. */
export function getLevelProgress(bestStreakDays: number): number {
  const current = getLevelForStreak(bestStreakDays);
  const next = getNextLevel(bestStreakDays);
  if (!next) return 100;
  const span = next.minStreakDays - current.minStreakDays;
  if (span <= 0) return 100;
  const progressed = bestStreakDays - current.minStreakDays;
  return Math.max(0, Math.min(100, Math.round((progressed / span) * 100)));
}

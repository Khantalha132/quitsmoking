import { getActiveQuitPlan, getBestStreakSeconds as repoGetBestStreak } from "./database/quitPlanRepository";
import { getSmokingProfile } from "./database/smokingProfileRepository";
import { getCigaretteLogs } from "./database/cigaretteLogRepository";
import { getCravingLogs, getTodayCravingCount } from "./database/cravingLogRepository";
import { getRelapseCount } from "./database/relapseRepository";
import { getElapsedDuration, startOfDay, startOfMonth, startOfWeek, startOfYear } from "../utils/dateCalculations";
import { estimateCigarettesAvoided, costPerCigarette, subtractRelapsedCigarettes } from "../utils/cigaretteCalculations";
import { getMoneySavedBreakdown } from "../utils/moneyCalculations";
import { getCurrentStreakDays, secondsToDays } from "../utils/streakCalculations";
import { getNextMilestone } from "../constants/healthMilestones";
import { syncAchievements } from "./database/achievementsRepository";

export interface DashboardStats {
  hasActivePlan: boolean;
  quitDate: string | null;
  elapsed: ReturnType<typeof getElapsedDuration>;
  currentStreakDays: number;
  bestStreakDays: number;
  cigarettesAvoided: number;
  moneySaved: ReturnType<typeof getMoneySavedBreakdown>;
  todayCravingCount: number;
  nextMilestone: ReturnType<typeof getNextMilestone>;
}

/** Aggregates everything the Home dashboard needs into a single call. */
export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const [plan, profile] = await Promise.all([
    getActiveQuitPlan(userId),
    getSmokingProfile(userId),
  ]);

  if (!plan || !profile) {
    return {
      hasActivePlan: false,
      quitDate: null,
      elapsed: { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 },
      currentStreakDays: 0,
      bestStreakDays: 0,
      cigarettesAvoided: 0,
      moneySaved: { daily: 0, weekly: 0, monthly: 0, yearly: 0, total: 0 },
      todayCravingCount: 0,
      nextMilestone: null,
    };
  }

  const elapsed = getElapsedDuration(plan.quitDate);
  const rawAvoided = estimateCigarettesAvoided(profile.cigarettesPerDay, elapsed.totalSeconds);

  // Subtract any cigarettes actually logged since this plan started so the
  // "avoided" number stays honest after a partial-day relapse log.
  const logsSincePlan = await getCigaretteLogs(userId, {
    from: plan.quitDate,
    to: new Date().toISOString(),
  });
  const cigarettesAvoided = subtractRelapsedCigarettes(rawAvoided, logsSincePlan.length);

  const moneySaved = getMoneySavedBreakdown(
    profile.cigarettesPerDay,
    profile.packCost,
    profile.cigarettesPerPack,
    cigarettesAvoided
  );

  const bestStreakSeconds = await repoGetBestStreak(userId);
  const todayCravingCount = await getTodayCravingCount(userId);

  const currentStreakDays = getCurrentStreakDays(plan.quitDate);
  const bestStreakDays = secondsToDays(bestStreakSeconds);

  await syncAchievements({
    currentStreakDays,
    bestStreakDays,
    cigarettesAvoided,
    totalMoneySaved: moneySaved.total,
  });

  return {
    hasActivePlan: true,
    quitDate: plan.quitDate,
    elapsed,
    currentStreakDays,
    bestStreakDays,
    cigarettesAvoided,
    moneySaved,
    todayCravingCount,
    nextMilestone: getNextMilestone(elapsed.totalSeconds),
  };
}

export type StatsRangeKey = "today" | "week" | "month" | "year" | "all";

export interface RangeStats {
  smokeFreeDays: number;
  cigarettesAvoided: number;
  cigarettesSmoked: number;
  moneySaved: number;
  cravings: number;
  relapses: number;
  bestStreakDays: number;
  currentStreakDays: number;
}

function getRangeBounds(range: StatsRangeKey): { from: string; to: string } {
  const now = new Date();
  const to = now.toISOString();
  let from: Date;
  switch (range) {
    case "today":
      from = startOfDay(now);
      break;
    case "week":
      from = startOfWeek(now);
      break;
    case "month":
      from = startOfMonth(now);
      break;
    case "year":
      from = startOfYear(now);
      break;
    default:
      from = new Date(0);
  }
  return { from: from.toISOString(), to };
}

/** Powers the Statistics screen's Today/Week/Month/Year/All Time tabs. */
export async function getRangeStats(userId: string, range: StatsRangeKey): Promise<RangeStats> {
  const bounds = range === "all" ? undefined : getRangeBounds(range);

  const [plan, profile, cigLogs, cravings, relapses, bestStreakSeconds] = await Promise.all([
    getActiveQuitPlan(userId),
    getSmokingProfile(userId),
    getCigaretteLogs(userId, bounds),
    getCravingLogs(userId, bounds),
    getRelapseCount(userId, bounds),
    repoGetBestStreak(userId),
  ]);

  // Every logged cigarette counts as smoked, whether or not it reset the
  // streak (relapse flow also writes a cigarette log, so no double count).
  const cigarettesSmoked = cigLogs.length;

  let cigarettesAvoided = 0;
  let currentStreakDays = 0;
  let perCig = 0;
  if (plan && profile) {
    currentStreakDays = getCurrentStreakDays(plan.quitDate);
    perCig = costPerCigarette(profile.packCost, profile.cigarettesPerPack);

    // "Avoided" is scoped to the selected range: only the part of the range
    // that overlaps the active plan counts, so Today/Week/Month/Year/All differ.
    const now = Date.now();
    const planStart = new Date(plan.quitDate).getTime();
    const rangeStart = bounds ? new Date(bounds.from).getTime() : planStart;
    const windowStart = Math.max(planStart, rangeStart);
    const windowSeconds = Math.max(0, Math.floor((now - windowStart) / 1000));
    const avoidedInWindow = estimateCigarettesAvoided(profile.cigarettesPerDay, windowSeconds);
    const smokedInWindow = cigLogs.filter(
      (l) => new Date(l.timestamp).getTime() >= windowStart
    ).length;
    cigarettesAvoided = subtractRelapsedCigarettes(avoidedInWindow, smokedInWindow);
  }

  const moneySaved = Math.round(cigarettesAvoided * perCig * 100) / 100;

  return {
    smokeFreeDays: currentStreakDays,
    cigarettesAvoided,
    cigarettesSmoked,
    moneySaved,
    cravings: cravings.length,
    relapses,
    bestStreakDays: secondsToDays(bestStreakSeconds),
    currentStreakDays,
  };
}

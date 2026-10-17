import { getCigaretteLogs } from "../database/cigaretteLogRepository";
import { getCravingLogs } from "../database/cravingLogRepository";
import { getRelapseHistory } from "../database/relapseRepository";
import { getJournalEntries } from "../database/journalRepository";
import { getSmokingProfile } from "../database/smokingProfileRepository";
import { getAllQuitPlans } from "../database/quitPlanRepository";
import { getAllAchievements } from "../database/achievementsRepository";
import { getSavingsGoals } from "../database/savingsGoalRepository";
import { getGoals } from "../database/goalsRepository";
import type { User } from "../../types/models";

/**
 * Builds a full JSON export of the user's local data (PRD 17/24: data
 * export / backup). The caller is responsible for writing this to a file
 * (e.g. via expo-file-system + expo-sharing) and presenting a share sheet.
 */
export async function buildDataExport(user: User) {
  const [profile, plans, cigaretteLogs, cravingLogs, relapses, journalEntries, achievements, savingsGoals, goals] =
    await Promise.all([
      getSmokingProfile(user.id),
      getAllQuitPlans(user.id),
      getCigaretteLogs(user.id),
      getCravingLogs(user.id),
      getRelapseHistory(user.id),
      getJournalEntries(user.id),
      getAllAchievements(),
      getSavingsGoals(user.id),
      getGoals(user.id, { status: "all" }),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    user,
    profile,
    quitPlans: plans,
    cigaretteLogs,
    cravingLogs,
    relapses,
    journalEntries,
    achievements: achievements.filter((a) => a.unlockedAt),
    savingsGoals,
    goals,
  };
}

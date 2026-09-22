import type { AchievementCategory } from "../types/models";

export interface AchievementDefinition {
  key: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  /** Meaning depends on category: streak/milestone = days, cigarettes = count, money = currency units. */
  threshold: number;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  { key: "first_day", title: "First Day", description: "Completed your first smoke-free day.", category: "streak", icon: "sunrise", threshold: 1 },
  { key: "three_days", title: "3 Days Smoke-Free", description: "Three days in a row without smoking.", category: "streak", icon: "flame", threshold: 3 },
  { key: "one_week", title: "One Week", description: "A full week of staying smoke-free.", category: "streak", icon: "calendar-check", threshold: 7 },
  { key: "two_weeks", title: "Two Weeks", description: "Two weeks smoke-free — habits are shifting.", category: "streak", icon: "calendar-check-2", threshold: 14 },
  { key: "one_month", title: "One Month", description: "A full month without smoking.", category: "streak", icon: "medal", threshold: 30 },
  { key: "ninety_days", title: "90 Days Smoke-Free", description: "Three months of consistent progress.", category: "streak", icon: "trophy", threshold: 90 },
  { key: "one_year", title: "One Year Smoke-Free", description: "A full year of being smoke-free.", category: "streak", icon: "crown", threshold: 365 },

  { key: "cigs_100", title: "100 Cigarettes Avoided", description: "You've avoided 100 cigarettes.", category: "cigarettes", icon: "shield", threshold: 100 },
  { key: "cigs_1000", title: "1000 Cigarettes Avoided", description: "You've avoided 1,000 cigarettes.", category: "cigarettes", icon: "shield-check", threshold: 1000 },

  { key: "money_100", title: "$100 Saved", description: "You've saved $100 by not smoking.", category: "money", icon: "piggy-bank", threshold: 100 },
  { key: "money_500", title: "$500 Saved", description: "You've saved $500 by not smoking.", category: "money", icon: "banknote", threshold: 500 },
];

export interface AchievementProgress {
  key: string;
  unlocked: boolean;
}

/**
 * Pure function: given current stats, returns which achievement keys
 * should be unlocked. Callers persist/unlock in the repository layer.
 */
export function evaluateAchievements(stats: {
  currentStreakDays: number;
  bestStreakDays: number;
  cigarettesAvoided: number;
  totalMoneySaved: number;
}): AchievementProgress[] {
  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    let unlocked = false;
    if (def.category === "streak") {
      unlocked = stats.bestStreakDays >= def.threshold;
    } else if (def.category === "cigarettes") {
      unlocked = stats.cigarettesAvoided >= def.threshold;
    } else if (def.category === "money") {
      unlocked = stats.totalMoneySaved >= def.threshold;
    }
    return { key: def.key, unlocked };
  });
}

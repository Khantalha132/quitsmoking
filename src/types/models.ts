/**
 * Core domain models for the Quit Smoking application.
 * These map closely to the SQLite schema in src/services/database/schema.ts
 */

export type QuitMethod = "immediate" | "gradual" | "unsure";

export type MotivationReason =
  | "health"
  | "money"
  | "family"
  | "fitness"
  | "appearance"
  | "smell"
  | "personal"
  | "other";

export type Trigger =
  | "stress"
  | "coffee"
  | "alcohol"
  | "work"
  | "socializing"
  | "after_meal"
  | "driving"
  | "boredom"
  | "anxiety"
  | "habit"
  | "other";

export type Mood = "great" | "good" | "neutral" | "bad" | "terrible";

export type Theme = "light" | "dark" | "system";

export type Currency = "USD" | "EUR" | "GBP" | "PKR" | "INR" | "AUD" | "CAD";

export interface User {
  id: string;
  name: string | null;
  email: string | null;
  authProvider: "none" | "email" | "phone" | "google" | "facebook" | "apple";
  phone: string | null;
  createdAt: string; // ISO date
  isPremium: boolean;
}

export interface SmokingProfile {
  id: string;
  userId: string;
  cigarettesPerDay: number;
  packCost: number;
  cigarettesPerPack: number;
  smokingYears: number;
  quitMethod: QuitMethod;
  motivations: MotivationReason[];
  currency: Currency;
  /** How many times the user has previously tried to quit. */
  previousQuitAttempts: number;
  /** The triggers the user identifies as their primary smoking triggers, captured at onboarding. */
  primaryTriggers: Trigger[];
  /** A short, user-authored daily motivation goal shown on the dashboard. */
  dailyMotivationGoal: string | null;
}

export interface QuitPlan {
  id: string;
  userId: string;
  quitDate: string; // ISO datetime — the moment the "smoke-free" clock starts
  createdAt: string;
  active: boolean;
}

export interface CigaretteLog {
  id: string;
  userId: string;
  timestamp: string; // ISO datetime
  trigger: Trigger;
  location: string | null;
  mood: Mood | null;
  notes: string | null;
  isRelapse: boolean;
}

export interface CravingLog {
  id: string;
  userId: string;
  timestamp: string;
  intensity: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
  outcome: "resisted" | "smoked" | "unresolved";
  techniqueUsed: string | null;
  trigger: Trigger | null;
  mood: Mood | null;
}

export interface Relapse {
  id: string;
  userId: string;
  timestamp: string;
  trigger: Trigger;
  notes: string | null;
  streakLengthAtRelapseSeconds: number;
}

export type AchievementCategory = "streak" | "cigarettes" | "money" | "milestone";

export interface Achievement {
  id: string;
  key: string; // stable identifier, e.g. "first_day"
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  threshold: number; // meaning depends on category (days, count, or cents)
  unlockedAt: string | null; // null = locked
}

export interface HealthMilestone {
  id: string;
  key: string;
  offsetSeconds: number; // seconds after quit date when this milestone completes
  title: string;
  description: string;
  icon: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  body: string;
  mood: Mood | null;
  tags: string[];
}

export interface NotificationSetting {
  id: string;
  userId: string;
  morningMotivationEnabled: boolean;
  morningMotivationTime: string; // "HH:mm"
  cravingReminderEnabled: boolean;
  milestoneAlertsEnabled: boolean;
  savingsAlertsEnabled: boolean;
}

export type GoalType =
  | "quit_completely"
  | "reduce_cigarettes"
  | "money_saved"
  | "smoke_free_days"
  | "cigarettes_avoided"
  | "custom";

export type GoalStatus = "active" | "paused" | "completed" | "cancelled";

/** Unified goal model — money, streak, cigarette, or custom targets. */
export interface UserGoal {
  id: string;
  userId: string;
  type: GoalType;
  title: string;
  /** Numeric target ($, days, cigarettes, etc depending on type) */
  targetValue: number;
  /** Optional target date ISO */
  targetDate: string | null;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  /** Optional reminder time "HH:mm" */
  reminderTime: string | null;
}

/** @deprecated Prefer UserGoal — kept for migration compatibility */
export interface SavingsGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  createdAt: string;
  achievedAt: string | null;
}

export interface AppSettings {
  theme: Theme;
  currency: Currency;
  units: "metric" | "imperial";
  reducedMotion: boolean;
}

export interface SubscriptionState {
  isPremium: boolean;
  productId: string | null;
  expiresAt: string | null;
  willRenew: boolean;
}

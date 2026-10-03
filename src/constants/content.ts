import type { MotivationReason, Trigger } from "../types/models";

/**
 * Rotating motivational messages. Deliberately supportive and
 * non-judgmental — no guilt, fear, or shame framing (PRD section 10/14).
 */
export const MOTIVATIONAL_MESSAGES: string[] = [
  "One craving does not define your journey.",
  "Every cigarette you don't smoke is a win.",
  "Your progress is measured in moments, not perfection.",
  "You've already proven you can do hard things.",
  "Cravings are temporary. Your reasons for quitting are lasting.",
  "Each smoke-free hour is your body saying thank you.",
  "Progress isn't a straight line, and that's okay.",
  "You're not just quitting something — you're choosing something better.",
  "Small wins add up to real change.",
  "Be proud of how far you've already come.",
];

export function getTodayMotivationalMessage(date: Date = new Date()): string {
  const dayIndex = Math.floor(date.getTime() / 86400000);
  return MOTIVATIONAL_MESSAGES[dayIndex % MOTIVATIONAL_MESSAGES.length];
}

export const CRAVING_TECHNIQUES = [
  { key: "breathing", label: "Deep Breathing", icon: "wind" },
  { key: "water", label: "Drink Water", icon: "glass-water" },
  { key: "walk", label: "Walk", icon: "footprints" },
  { key: "distract", label: "Distract Yourself", icon: "shuffle" },
  { key: "gum", label: "Chew Gum", icon: "candy" },
  { key: "supporter", label: "Contact a Supporter", icon: "phone" },
] as const;

export const TRIGGER_LABELS: Record<Trigger, string> = {
  stress: "Stress",
  coffee: "Coffee",
  alcohol: "Alcohol",
  work: "Work",
  socializing: "Socializing",
  after_meal: "After Meal",
  driving: "Driving",
  boredom: "Boredom",
  anxiety: "Anxiety",
  habit: "Habit",
  other: "Other",
};

export const RELAPSE_TRIGGER_LABELS: Record<Trigger, string> = {
  ...TRIGGER_LABELS,
  socializing: "Social Situation",
};

export const MOTIVATION_REASON_LABELS: Record<MotivationReason, string> = {
  health: "Improve my health",
  money: "Save money",
  family: "Family",
  fitness: "Improve fitness",
  appearance: "Better appearance",
  smell: "Avoid cigarette smell",
  personal: "Personal reasons",
  other: "Other",
};

/** Alias used by onboarding — same as MOTIVATION_REASON_LABELS */
export const MOTIVATION_LABELS = MOTIVATION_REASON_LABELS;

export const RELAPSE_SUPPORT_MESSAGE =
  "That's okay. One cigarette doesn't erase your progress.";

export const CRAVING_INTRO_MESSAGE = "You're stronger than this craving.";

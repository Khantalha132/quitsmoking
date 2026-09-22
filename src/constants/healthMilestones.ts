import type { HealthMilestone } from "../types/models";

/**
 * Educational health-recovery timeline. Wording is deliberately hedged
 * ("begins to", "for many people", "can") — this is general health
 * education, not a medical guarantee or diagnosis, and recovery timelines
 * vary between individuals. Sourced from commonly cited public-health
 * smoking-cessation timelines (e.g. national health services' cessation
 * guidance); always displayed alongside a disclaimer in the UI.
 */
export const HEALTH_MILESTONES: Omit<HealthMilestone, "id">[] = [
  {
    key: "20_minutes",
    offsetSeconds: 20 * 60,
    title: "20 Minutes",
    description:
      "Your heart rate and blood pressure begin moving toward normal levels.",
    icon: "heart-pulse",
  },
  {
    key: "12_hours",
    offsetSeconds: 12 * 3600,
    title: "12 Hours",
    description:
      "Carbon monoxide levels in your blood begin dropping toward normal, allowing more oxygen to circulate.",
    icon: "wind",
  },
  {
    key: "24_hours",
    offsetSeconds: 24 * 3600,
    title: "24 Hours",
    description:
      "Your risk of a sudden cardiac event may already be starting to decrease compared to when you smoked.",
    icon: "heart",
  },
  {
    key: "48_hours",
    offsetSeconds: 48 * 3600,
    title: "48 Hours",
    description:
      "Nerve endings start to regrow, and your senses of taste and smell may begin to sharpen.",
    icon: "sparkles",
  },
  {
    key: "72_hours",
    offsetSeconds: 72 * 3600,
    title: "72 Hours",
    description:
      "Nicotine is typically out of your body by now. Breathing may feel easier as airways start to relax.",
    icon: "lungs",
  },
  {
    key: "2_weeks",
    offsetSeconds: 14 * 86400,
    title: "2 Weeks",
    description:
      "Circulation continues to improve for many people, which can make walking and light exercise feel easier.",
    icon: "activity",
  },
  {
    key: "1_month",
    offsetSeconds: 30 * 86400,
    title: "1 Month",
    description:
      "Lung function can continue improving, and some people notice less coughing and shortness of breath.",
    icon: "trending-up",
  },
  {
    key: "3_months",
    offsetSeconds: 90 * 86400,
    title: "3 Months",
    description:
      "Circulation and lung function often keep improving over this period for people who stay smoke-free.",
    icon: "refresh-cw",
  },
  {
    key: "6_months",
    offsetSeconds: 182 * 86400,
    title: "6 Months",
    description:
      "Coping skills for stress and cravings tend to feel stronger, and many people report better energy levels.",
    icon: "battery-charging",
  },
  {
    key: "1_year",
    offsetSeconds: 365 * 86400,
    title: "1 Year",
    description:
      "Excess risk of coronary heart disease can drop substantially compared to someone who continues to smoke.",
    icon: "award",
  },
];

export function getMilestoneProgress(
  milestone: Omit<HealthMilestone, "id">,
  elapsedSeconds: number
): { state: "completed" | "in_progress" | "upcoming"; percent: number } {
  if (elapsedSeconds >= milestone.offsetSeconds) {
    return { state: "completed", percent: 100 };
  }
  const percent = Math.max(0, Math.min(100, (elapsedSeconds / milestone.offsetSeconds) * 100));
  return { state: percent > 0 ? "in_progress" : "upcoming", percent };
}

/** Returns the next not-yet-completed milestone, or null if all are done. */
export function getNextMilestone(
  elapsedSeconds: number
): (Omit<HealthMilestone, "id"> & { percent: number }) | null {
  const next = HEALTH_MILESTONES.find((m) => elapsedSeconds < m.offsetSeconds);
  if (!next) return null;
  const { percent } = getMilestoneProgress(next, elapsedSeconds);
  return { ...next, percent };
}

import type { Mood, Trigger } from "../types/models";

export interface TriggerCount {
  trigger: Trigger;
  count: number;
}

/**
 * Ranks triggers by frequency, descending. Callers combine craving-log
 * triggers with relapse triggers before calling this — per the Product
 * Feature Expansion Plan §9 ("use relapse data to improve trigger
 * insights"), a relapse's trigger is just as informative as a resisted
 * craving's trigger for spotting patterns.
 */
export function getMostCommonTriggers(
  triggers: (Trigger | null)[],
  topN = 3
): TriggerCount[] {
  const counts = new Map<Trigger, number>();
  for (const t of triggers) {
    if (!t) continue;
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([trigger, count]) => ({ trigger, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, topN);
}

export interface HourCount {
  hour: number; // 0-23, local time
  count: number;
}

/** Returns craving counts bucketed by hour-of-day, sorted by hour ascending. */
export function getCravingsByHour(timestamps: string[]): HourCount[] {
  const counts = new Array(24).fill(0);
  for (const ts of timestamps) {
    const hour = new Date(ts).getHours();
    counts[hour] += 1;
  }
  return counts.map((count, hour) => ({ hour, count }));
}

/** The single hour-of-day with the most cravings, or null if there's no data. */
export function getPeakCravingHour(timestamps: string[]): number | null {
  if (timestamps.length === 0) return null;
  const byHour = getCravingsByHour(timestamps);
  const peak = byHour.reduce((max, cur) => (cur.count > max.count ? cur : max), byHour[0]);
  return peak.count > 0 ? peak.hour : null;
}

/** Formats an hour (0-23) as a friendly 12-hour label, e.g. 14 -> "2 PM". */
export function formatHourLabel(hour: number): string {
  const period = hour < 12 ? "AM" : "PM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour} ${period}`;
}

export type MoodCorrelation = Partial<Record<Mood, { count: number; averageIntensity: number }>>;

/**
 * Average craving intensity grouped by the mood recorded alongside it —
 * a simple, honest correlation (not causation) view. Moods with zero
 * entries are omitted rather than shown as a misleading average of 0.
 */
export function getMoodCorrelation(
  entries: { mood: Mood | null; intensity: number }[]
): MoodCorrelation {
  const byMood = new Map<Mood, number[]>();
  for (const e of entries) {
    if (!e.mood) continue;
    const list = byMood.get(e.mood) ?? [];
    list.push(e.intensity);
    byMood.set(e.mood, list);
  }
  const result: MoodCorrelation = {};
  for (const [mood, intensities] of byMood) {
    const sum = intensities.reduce((a, b) => a + b, 0);
    result[mood] = {
      count: intensities.length,
      averageIntensity: Math.round((sum / intensities.length) * 10) / 10,
    };
  }
  return result;
}

export interface DayCount {
  date: string; // "YYYY-MM-DD"
  count: number;
}

/** Craving counts per calendar day for the trailing `days` days (default 7), including zero-count days. */
export function getDailyTrend(timestamps: string[], days = 7, now: Date = new Date()): DayCount[] {
  const buckets: DayCount[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(day.getDate() - i);
    const dateKey = day.toISOString().slice(0, 10);
    buckets.push({ date: dateKey, count: 0 });
  }
  const indexByDate = new Map(buckets.map((b, i) => [b.date, i]));
  for (const ts of timestamps) {
    const dateKey = new Date(ts).toISOString().slice(0, 10);
    const idx = indexByDate.get(dateKey);
    if (idx !== undefined) buckets[idx].count += 1;
  }
  return buckets;
}

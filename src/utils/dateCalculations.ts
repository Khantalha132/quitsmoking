/**
 * Pure, dependency-free date/duration helpers. Kept side-effect free so
 * they're trivially unit-testable and reusable from both UI and services.
 */

export interface DurationParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

/** Breaks down the elapsed time between `from` and `now` into d/h/m/s. */
export function getElapsedDuration(from: Date | string, now: Date = new Date()): DurationParts {
  const fromDate = typeof from === "string" ? new Date(from) : from;
  const totalMs = Math.max(0, now.getTime() - fromDate.getTime());
  const totalSeconds = Math.floor(totalMs / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, totalSeconds };
}

/** Formats a DurationParts as "12 Days 7 Hours 32 Minutes" for the dashboard. */
export function formatSmokeFreeDuration(parts: DurationParts): string {
  const segments: string[] = [];
  segments.push(`${parts.days} Day${parts.days === 1 ? "" : "s"}`);
  segments.push(`${parts.hours} Hour${parts.hours === 1 ? "" : "s"}`);
  segments.push(`${parts.minutes} Minute${parts.minutes === 1 ? "" : "s"}`);
  return segments.join(" ");
}

export function startOfDay(date: Date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function startOfWeek(date: Date = new Date()): Date {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() - day);
  return d;
}

export function startOfMonth(date: Date = new Date()): Date {
  const d = startOfDay(date);
  d.setDate(1);
  return d;
}

export function startOfYear(date: Date = new Date()): Date {
  const d = startOfDay(date);
  d.setMonth(0, 1);
  return d;
}

export function daysBetween(a: Date | string, b: Date | string): number {
  const aDate = typeof a === "string" ? new Date(a) : a;
  const bDate = typeof b === "string" ? new Date(b) : b;
  const msPerDay = 86400000;
  return Math.floor(Math.abs(bDate.getTime() - aDate.getTime()) / msPerDay);
}

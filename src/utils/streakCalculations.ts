import { getElapsedDuration } from "./dateCalculations";

/** Current streak length in whole days, based on the active quit plan's start date. */
export function getCurrentStreakDays(quitDate: string, now: Date = new Date()): number {
  return getElapsedDuration(quitDate, now).days;
}

export function getCurrentStreakSeconds(quitDate: string, now: Date = new Date()): number {
  return getElapsedDuration(quitDate, now).totalSeconds;
}

/**
 * Best streak is the max of all past streak lengths (captured at the
 * moment of each relapse) and the current in-progress streak. Relapse
 * history should never be deleted, so this always reflects true history.
 */
export function getBestStreakSeconds(
  pastStreakSecondsList: number[],
  currentStreakSeconds: number
): number {
  return Math.max(0, currentStreakSeconds, ...pastStreakSecondsList);
}

export function secondsToDays(seconds: number): number {
  return Math.floor(seconds / 86400);
}

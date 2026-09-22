import { costPerCigarette } from "./cigaretteCalculations";

export interface MoneySavedBreakdown {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
  total: number;
}

/** Total money saved = cigarettes avoided (not relapsed) × cost per cigarette. */
export function calculateMoneySaved(cigarettesAvoided: number, costPerCig: number): number {
  return roundCurrency(cigarettesAvoided * costPerCig);
}

/**
 * Produces daily/weekly/monthly/yearly/total projections. Daily/weekly/
 * monthly/yearly are *rate* projections based on the user's per-day habit
 * (useful for "at this pace you'll save $X/month" messaging), while
 * `total` is the actual cumulative amount saved since quitting.
 */
export function getMoneySavedBreakdown(
  cigarettesPerDay: number,
  packCost: number,
  cigarettesPerPack: number,
  totalCigarettesAvoided: number
): MoneySavedBreakdown {
  const perCig = costPerCigarette(packCost, cigarettesPerPack);
  const daily = roundCurrency(cigarettesPerDay * perCig);
  return {
    daily,
    weekly: roundCurrency(daily * 7),
    monthly: roundCurrency(daily * 30),
    yearly: roundCurrency(daily * 365),
    total: calculateMoneySaved(totalCigarettesAvoided, perCig),
  };
}

export function getSavingsGoalProgress(
  currentSaved: number,
  targetAmount: number
): { percent: number; remaining: number; isComplete: boolean } {
  if (targetAmount <= 0) return { percent: 0, remaining: 0, isComplete: false };
  const percent = Math.min(100, roundCurrency((currentSaved / targetAmount) * 100));
  const remaining = Math.max(0, roundCurrency(targetAmount - currentSaved));
  return { percent, remaining, isComplete: currentSaved >= targetAmount };
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

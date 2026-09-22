/**
 * Pure calculations for "cigarettes not smoked" and related counts.
 * These never touch the database — they take primitive inputs so they're
 * easy to unit test and reuse from notifications, widgets, etc.
 */

export interface SmokingRate {
  cigarettesPerDay: number;
}

/**
 * Estimates cigarettes avoided since quitting, based on the user's
 * pre-quit daily rate and elapsed smoke-free seconds. This is an estimate
 * communicated to the user as such — it is not a medical measurement.
 */
export function estimateCigarettesAvoided(
  cigarettesPerDay: number,
  elapsedSeconds: number
): number {
  if (cigarettesPerDay <= 0 || elapsedSeconds <= 0) return 0;
  const perSecondRate = cigarettesPerDay / 86400;
  return Math.floor(perSecondRate * elapsedSeconds);
}

/** Cost of a single cigarette, derived from pack price and pack size. */
export function costPerCigarette(packCost: number, cigarettesPerPack: number): number {
  if (cigarettesPerPack <= 0) return 0;
  return packCost / cigarettesPerPack;
}

export function subtractRelapsedCigarettes(
  avoidedEstimate: number,
  totalCigarettesSmokedSinceQuit: number
): number {
  return Math.max(0, avoidedEstimate - totalCigarettesSmokedSinceQuit);
}

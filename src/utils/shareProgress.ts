import { getLevelForStreak } from "../constants/quitLevels";

export interface ShareableProgress {
  currentStreakDays: number;
  bestStreakDays: number;
  cigarettesAvoided: number;
  moneySaved: number;
}

/**
 * Pure message builder — deliberately has NO react-native import, so it
 * runs under this project's plain ts-jest unit-test config (see
 * jest.config.js / README's testing note). The actual Share.share()
 * call lives in src/services/shareService.ts instead, which is used
 * directly by screens and isn't unit tested the same way.
 */
export function buildProgressShareMessage(progress: ShareableProgress): string {
  const level = getLevelForStreak(progress.bestStreakDays);
  return (
    `I've been smoke-free for ${progress.currentStreakDays} day${progress.currentStreakDays === 1 ? "" : "s"} 🚭\n\n` +
    `✅ ${progress.cigarettesAvoided.toLocaleString()} cigarettes avoided\n` +
    `💰 $${progress.moneySaved.toFixed(2)} saved\n` +
    `🏆 Level: ${level.title}\n\n` +
    `Tracked with Quit Smoking Coach`
  );
}

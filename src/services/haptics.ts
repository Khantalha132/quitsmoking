import * as Haptics from "expo-haptics";

/**
 * Thin wrapper around expo-haptics. Every call is wrapped in a
 * try/catch and never awaited by callers — haptic feedback is a
 * cosmetic touch, and a failure here (e.g. running on web, where
 * haptics aren't supported) must never interrupt or throw inside a
 * real user action like logging a craving or unlocking an achievement.
 */
function safe(fn: () => Promise<void>) {
  fn().catch(() => {
    /* haptics unsupported on this platform — ignore */
  });
}

export const haptics = {
  /** Light tap — selecting a chip, toggling an option. */
  selection: () => safe(() => Haptics.selectionAsync()),
  /** A successful, positive action — craving passed, goal completed, achievement unlocked. */
  success: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** A cautionary action — logging a relapse. */
  warning: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** A firm confirmation tap — primary button presses in high-stakes flows. */
  impact: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
};

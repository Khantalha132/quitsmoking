import {
  getCurrentStreakDays,
  getCurrentStreakSeconds,
  getBestStreakSeconds,
  secondsToDays,
} from "../../src/utils/streakCalculations";

describe("streakCalculations", () => {
  describe("getCurrentStreakDays", () => {
    it("computes whole days since quit date", () => {
      const quitDate = "2026-01-01T00:00:00.000Z";
      const now = new Date("2026-01-15T12:00:00.000Z");
      expect(getCurrentStreakDays(quitDate, now)).toBe(14);
    });
  });

  describe("getCurrentStreakSeconds", () => {
    it("computes elapsed seconds since quit date", () => {
      const quitDate = "2026-01-01T00:00:00.000Z";
      const now = new Date("2026-01-01T01:00:00.000Z");
      expect(getCurrentStreakSeconds(quitDate, now)).toBe(3600);
    });
  });

  describe("getBestStreakSeconds", () => {
    it("returns the max of past streaks and the current streak", () => {
      expect(getBestStreakSeconds([100, 500, 300], 200)).toBe(500);
    });

    it("returns the current streak when it exceeds all past streaks", () => {
      expect(getBestStreakSeconds([100, 200], 900)).toBe(900);
    });

    it("handles an empty history", () => {
      expect(getBestStreakSeconds([], 150)).toBe(150);
    });
  });

  describe("secondsToDays", () => {
    it("floors partial days", () => {
      expect(secondsToDays(86400 * 2.9)).toBe(2);
    });
  });
});

import { getLevelForStreak, getNextLevel, getLevelProgress, QUIT_LEVELS } from "../../src/constants/quitLevels";

describe("quitLevels", () => {
  describe("getLevelForStreak", () => {
    it("returns Beginner at 0 days", () => {
      expect(getLevelForStreak(0).key).toBe("beginner");
    });

    it("returns Fighter at the 3-day threshold", () => {
      expect(getLevelForStreak(3).key).toBe("fighter");
    });

    it("returns Strong just below the Champion threshold", () => {
      expect(getLevelForStreak(29).key).toBe("strong");
    });

    it("returns Smoke-Free at 90+ days", () => {
      expect(getLevelForStreak(90).key).toBe("smoke_free");
      expect(getLevelForStreak(500).key).toBe("smoke_free");
    });
  });

  describe("getNextLevel", () => {
    it("returns Fighter as the next level for a Beginner", () => {
      expect(getNextLevel(1)?.key).toBe("fighter");
    });

    it("returns null once at the highest level", () => {
      expect(getNextLevel(90)).toBeNull();
    });
  });

  describe("getLevelProgress", () => {
    it("returns 0 right at the start of a level", () => {
      expect(getLevelProgress(3)).toBe(0);
    });

    it("returns 100 at the highest level", () => {
      expect(getLevelProgress(90)).toBe(100);
    });

    it("returns a partial percentage mid-level", () => {
      // Fighter spans 3-14 days; at day 8, that's ~45% through.
      const progress = getLevelProgress(8);
      expect(progress).toBeGreaterThan(0);
      expect(progress).toBeLessThan(100);
    });
  });

  it("defines levels in ascending threshold order", () => {
    for (let i = 1; i < QUIT_LEVELS.length; i++) {
      expect(QUIT_LEVELS[i].minStreakDays).toBeGreaterThan(QUIT_LEVELS[i - 1].minStreakDays);
    }
  });
});

import { evaluateAchievements, ACHIEVEMENT_DEFINITIONS } from "../../src/constants/achievements";

describe("achievements", () => {
  describe("evaluateAchievements", () => {
    it("unlocks streak achievements based on best streak days", () => {
      const results = evaluateAchievements({
        currentStreakDays: 3,
        bestStreakDays: 7,
        cigarettesAvoided: 0,
        totalMoneySaved: 0,
      });
      expect(results.find((r) => r.key === "first_day")?.unlocked).toBe(true);
      expect(results.find((r) => r.key === "three_days")?.unlocked).toBe(true);
      expect(results.find((r) => r.key === "one_week")?.unlocked).toBe(true);
      expect(results.find((r) => r.key === "two_weeks")?.unlocked).toBe(false);
    });

    it("unlocks cigarette-count achievements independently of streak", () => {
      const results = evaluateAchievements({
        currentStreakDays: 0,
        bestStreakDays: 0,
        cigarettesAvoided: 150,
        totalMoneySaved: 0,
      });
      expect(results.find((r) => r.key === "cigs_100")?.unlocked).toBe(true);
      expect(results.find((r) => r.key === "cigs_1000")?.unlocked).toBe(false);
    });

    it("unlocks money achievements at the correct thresholds", () => {
      const results = evaluateAchievements({
        currentStreakDays: 0,
        bestStreakDays: 0,
        cigarettesAvoided: 0,
        totalMoneySaved: 500,
      });
      expect(results.find((r) => r.key === "money_100")?.unlocked).toBe(true);
      expect(results.find((r) => r.key === "money_500")?.unlocked).toBe(true);
    });

    it("returns an entry for every defined achievement", () => {
      const results = evaluateAchievements({
        currentStreakDays: 0,
        bestStreakDays: 0,
        cigarettesAvoided: 0,
        totalMoneySaved: 0,
      });
      expect(results).toHaveLength(ACHIEVEMENT_DEFINITIONS.length);
      expect(results.every((r) => r.unlocked === false)).toBe(true);
    });
  });
});

import { buildProgressShareMessage } from "../../src/utils/shareProgress";

describe("shareProgress", () => {
  describe("buildProgressShareMessage", () => {
    it("includes streak, cigarettes avoided, and money saved", () => {
      const msg = buildProgressShareMessage({
        currentStreakDays: 14,
        bestStreakDays: 14,
        cigarettesAvoided: 280,
        moneySaved: 140.5,
      });
      expect(msg).toContain("14 days");
      expect(msg).toContain("280 cigarettes avoided");
      expect(msg).toContain("$140.50 saved");
    });

    it("uses singular 'day' for a 1-day streak", () => {
      const msg = buildProgressShareMessage({
        currentStreakDays: 1,
        bestStreakDays: 1,
        cigarettesAvoided: 5,
        moneySaved: 2.5,
      });
      expect(msg).toContain("1 day");
      expect(msg).not.toContain("1 days");
    });

    it("includes the level derived from best streak", () => {
      const msg = buildProgressShareMessage({
        currentStreakDays: 0,
        bestStreakDays: 30,
        cigarettesAvoided: 0,
        moneySaved: 0,
      });
      expect(msg).toContain("Champion");
    });
  });
});

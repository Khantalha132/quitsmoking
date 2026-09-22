import {
  calculateMoneySaved,
  getMoneySavedBreakdown,
  getSavingsGoalProgress,
} from "../../src/utils/moneyCalculations";

describe("moneyCalculations", () => {
  describe("calculateMoneySaved", () => {
    it("multiplies avoided cigarettes by cost per cigarette", () => {
      expect(calculateMoneySaved(100, 0.5)).toBe(50);
    });

    it("rounds to 2 decimal places", () => {
      expect(calculateMoneySaved(3, 0.333)).toBe(1);
    });
  });

  describe("getMoneySavedBreakdown", () => {
    it("produces daily/weekly/monthly/yearly projections from habit rate", () => {
      // 20/day, $10/pack, 20/pack => $0.50/cig => $10/day
      const breakdown = getMoneySavedBreakdown(20, 10, 20, 0);
      expect(breakdown.daily).toBe(10);
      expect(breakdown.weekly).toBe(70);
      expect(breakdown.monthly).toBe(300);
      expect(breakdown.yearly).toBe(3650);
    });

    it("computes total from actual cigarettes avoided, not the daily rate", () => {
      const breakdown = getMoneySavedBreakdown(20, 10, 20, 40);
      expect(breakdown.total).toBe(20); // 40 cigs * $0.50
    });
  });

  describe("getSavingsGoalProgress", () => {
    it("computes percent and remaining toward a goal", () => {
      const progress = getSavingsGoalProgress(435, 800);
      expect(progress.percent).toBeCloseTo(54.38, 1);
      expect(progress.remaining).toBeCloseTo(365, 1);
      expect(progress.isComplete).toBe(false);
    });

    it("caps percent at 100 and marks complete when saved >= target", () => {
      const progress = getSavingsGoalProgress(900, 800);
      expect(progress.percent).toBe(100);
      expect(progress.remaining).toBe(0);
      expect(progress.isComplete).toBe(true);
    });

    it("handles a zero target gracefully", () => {
      const progress = getSavingsGoalProgress(50, 0);
      expect(progress.percent).toBe(0);
      expect(progress.isComplete).toBe(false);
    });
  });
});

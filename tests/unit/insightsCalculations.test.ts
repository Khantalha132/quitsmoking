import {
  getMostCommonTriggers,
  getCravingsByHour,
  getPeakCravingHour,
  formatHourLabel,
  getMoodCorrelation,
  getDailyTrend,
} from "../../src/utils/insightsCalculations";

describe("insightsCalculations", () => {
  describe("getMostCommonTriggers", () => {
    it("ranks triggers descending by frequency", () => {
      const result = getMostCommonTriggers(["stress", "coffee", "stress", "stress", "boredom"]);
      expect(result[0]).toEqual({ trigger: "stress", count: 3 });
      expect(result).toHaveLength(3);
    });

    it("ignores null triggers", () => {
      const result = getMostCommonTriggers(["stress", null, null]);
      expect(result).toEqual([{ trigger: "stress", count: 1 }]);
    });

    it("respects topN", () => {
      const result = getMostCommonTriggers(["stress", "coffee", "alcohol", "work"], 2);
      expect(result).toHaveLength(2);
    });

    it("returns empty array for no data", () => {
      expect(getMostCommonTriggers([])).toEqual([]);
    });
  });

  describe("getCravingsByHour", () => {
    it("buckets timestamps into 24 hour slots", () => {
      const result = getCravingsByHour([]);
      expect(result).toHaveLength(24);
      expect(result.every((h) => h.count === 0)).toBe(true);
    });

    it("counts a timestamp into its correct local hour", () => {
      const d = new Date();
      d.setHours(14, 30, 0, 0);
      const result = getCravingsByHour([d.toISOString()]);
      expect(result[14].count).toBe(1);
    });
  });

  describe("getPeakCravingHour", () => {
    it("returns null with no data", () => {
      expect(getPeakCravingHour([])).toBeNull();
    });

    it("returns the hour with the most cravings", () => {
      const mk = (h: number) => {
        const d = new Date();
        d.setHours(h, 0, 0, 0);
        return d.toISOString();
      };
      const result = getPeakCravingHour([mk(9), mk(9), mk(20)]);
      expect(result).toBe(9);
    });
  });

  describe("formatHourLabel", () => {
    it("formats midnight, noon, and PM hours correctly", () => {
      expect(formatHourLabel(0)).toBe("12 AM");
      expect(formatHourLabel(12)).toBe("12 PM");
      expect(formatHourLabel(14)).toBe("2 PM");
      expect(formatHourLabel(9)).toBe("9 AM");
    });
  });

  describe("getMoodCorrelation", () => {
    it("averages intensity per mood", () => {
      const result = getMoodCorrelation([
        { mood: "bad", intensity: 8 },
        { mood: "bad", intensity: 6 },
        { mood: "neutral", intensity: 3 },
      ]);
      expect(result.bad).toEqual({ count: 2, averageIntensity: 7 });
      expect(result.neutral).toEqual({ count: 1, averageIntensity: 3 });
    });

    it("omits moods with no entries and ignores null moods", () => {
      const result = getMoodCorrelation([{ mood: null, intensity: 5 }]);
      expect(Object.keys(result)).toHaveLength(0);
    });
  });

  describe("getDailyTrend", () => {
    it("returns exactly `days` buckets including zero-count days", () => {
      const result = getDailyTrend([], 7);
      expect(result).toHaveLength(7);
      expect(result.every((d) => d.count === 0)).toBe(true);
    });

    it("counts a timestamp into today's bucket", () => {
      const now = new Date("2026-06-15T12:00:00.000Z");
      const result = getDailyTrend(["2026-06-15T08:00:00.000Z"], 3, now);
      expect(result[result.length - 1].count).toBe(1);
      expect(result[result.length - 1].date).toBe("2026-06-15");
    });
  });
});

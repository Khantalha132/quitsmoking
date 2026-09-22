import {
  getElapsedDuration,
  formatSmokeFreeDuration,
  daysBetween,
  startOfDay,
  startOfWeek,
  startOfMonth,
} from "../../src/utils/dateCalculations";

describe("dateCalculations", () => {
  describe("getElapsedDuration", () => {
    it("computes days/hours/minutes/seconds for a known offset", () => {
      const from = new Date("2026-01-01T00:00:00.000Z");
      const now = new Date("2026-01-03T07:32:15.000Z"); // 2d 7h 32m 15s later
      const result = getElapsedDuration(from, now);
      expect(result.days).toBe(2);
      expect(result.hours).toBe(7);
      expect(result.minutes).toBe(32);
      expect(result.seconds).toBe(15);
    });

    it("clamps negative elapsed time to zero (future quit date)", () => {
      const from = new Date("2026-01-05T00:00:00.000Z");
      const now = new Date("2026-01-01T00:00:00.000Z");
      const result = getElapsedDuration(from, now);
      expect(result.totalSeconds).toBe(0);
      expect(result.days).toBe(0);
    });

    it("accepts an ISO string as the from date", () => {
      const result = getElapsedDuration("2026-01-01T00:00:00.000Z", new Date("2026-01-01T01:00:00.000Z"));
      expect(result.hours).toBe(1);
    });
  });

  describe("formatSmokeFreeDuration", () => {
    it("formats plural units correctly", () => {
      const formatted = formatSmokeFreeDuration({
        days: 12,
        hours: 7,
        minutes: 32,
        seconds: 0,
        totalSeconds: 0,
      });
      expect(formatted).toBe("12 Days 7 Hours 32 Minutes");
    });

    it("formats singular units correctly", () => {
      const formatted = formatSmokeFreeDuration({
        days: 1,
        hours: 1,
        minutes: 1,
        seconds: 0,
        totalSeconds: 0,
      });
      expect(formatted).toBe("1 Day 1 Hour 1 Minute");
    });
  });

  describe("daysBetween", () => {
    it("returns absolute day difference regardless of order", () => {
      const a = "2026-01-01T00:00:00.000Z";
      const b = "2026-01-10T00:00:00.000Z";
      expect(daysBetween(a, b)).toBe(9);
      expect(daysBetween(b, a)).toBe(9);
    });
  });

  describe("startOfDay/Week/Month", () => {
    it("zeroes out time components for startOfDay", () => {
      const d = startOfDay(new Date("2026-03-15T18:45:00"));
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
    });

    it("startOfWeek lands on a Sunday", () => {
      const d = startOfWeek(new Date("2026-03-18T12:00:00")); // a Wednesday
      expect(d.getDay()).toBe(0);
    });

    it("startOfMonth lands on the 1st", () => {
      const d = startOfMonth(new Date("2026-03-18T12:00:00"));
      expect(d.getDate()).toBe(1);
    });
  });
});

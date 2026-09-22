import {
  estimateCigarettesAvoided,
  costPerCigarette,
  subtractRelapsedCigarettes,
} from "../../src/utils/cigaretteCalculations";

describe("cigaretteCalculations", () => {
  describe("estimateCigarettesAvoided", () => {
    it("estimates avoided cigarettes proportionally to elapsed time", () => {
      // 20/day => 1 every 4320 seconds. After exactly 1 day (86400s) => 20.
      expect(estimateCigarettesAvoided(20, 86400)).toBe(20);
    });

    it("returns 0 for zero or negative daily rate", () => {
      expect(estimateCigarettesAvoided(0, 86400)).toBe(0);
      expect(estimateCigarettesAvoided(-5, 86400)).toBe(0);
    });

    it("returns 0 for zero elapsed time", () => {
      expect(estimateCigarettesAvoided(20, 0)).toBe(0);
    });

    it("floors partial cigarettes", () => {
      // 10/day => 1 every 8640s. After 10000s => 1.157 -> floors to 1
      expect(estimateCigarettesAvoided(10, 10000)).toBe(1);
    });
  });

  describe("costPerCigarette", () => {
    it("divides pack cost by cigarettes per pack", () => {
      expect(costPerCigarette(10, 20)).toBeCloseTo(0.5);
    });

    it("returns 0 when cigarettes per pack is zero", () => {
      expect(costPerCigarette(10, 0)).toBe(0);
    });
  });

  describe("subtractRelapsedCigarettes", () => {
    it("subtracts smoked cigarettes from the avoided estimate", () => {
      expect(subtractRelapsedCigarettes(50, 5)).toBe(45);
    });

    it("never returns a negative number", () => {
      expect(subtractRelapsedCigarettes(3, 10)).toBe(0);
    });
  });
});

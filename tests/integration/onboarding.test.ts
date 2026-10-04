/**
 * Integration test: verifies that completing onboarding writes a
 * consistent, queryable state across the user/profile/quit-plan
 * repositories — i.e. the wizard's in-memory OnboardingData correctly
 * becomes durable SQLite rows in one transaction-like sequence.
 *
 * Run with: npm run test:integration
 * Requires the jest-expo preset (see jest.config.integration.js) to mock
 * expo-sqlite's native module.
 */
import { finalizeOnboarding } from "../../src/features/onboarding/finalizeOnboarding";
import { getOrCreateLocalUser } from "../../src/services/database/userRepository";
import { getSmokingProfile } from "../../src/services/database/smokingProfileRepository";
import { getActiveQuitPlan } from "../../src/services/database/quitPlanRepository";
import { resetDatabase } from "../../src/services/database/client";
import type { OnboardingData } from "../../src/features/onboarding/OnboardingContext";

jest.mock("../../src/services/notifications/notificationService", () => ({
  applyNotificationSettings: jest.fn().mockResolvedValue(undefined),
}));

describe("onboarding integration", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("persists smoking profile, quit plan, and optional account info", async () => {
    const data: OnboardingData = {
      cigarettesPerDay: 15,
      packCost: 12,
      cigarettesPerPack: 20,
      smokingYears: 8,
      quitMethod: "immediate",
      motivations: ["health", "money"],
      quitDate: new Date("2026-01-01T00:00:00.000Z").toISOString(),
      name: "Jordan",
      email: "jordan@example.com",
      previousQuitAttempts: 0,
      primaryTriggers: [],
      dailyMotivationGoal: "",
    };

    await finalizeOnboarding(data);

    const user = await getOrCreateLocalUser();
    expect(user.name).toBe("Jordan");
    expect(user.email).toBe("jordan@example.com");

    const profile = await getSmokingProfile(user.id);
    expect(profile?.cigarettesPerDay).toBe(15);
    expect(profile?.motivations).toEqual(["health", "money"]);

    const plan = await getActiveQuitPlan(user.id);
    expect(plan?.quitDate).toBe(data.quitDate);
    expect(plan?.active).toBe(true);
  });

  it("succeeds without name/email (continue without account)", async () => {
    const data: OnboardingData = {
      cigarettesPerDay: 10,
      packCost: 8,
      cigarettesPerPack: 20,
      smokingYears: 3,
      quitMethod: "gradual",
      motivations: ["fitness"],
      quitDate: new Date().toISOString(),
      name: "",
      email: "",
      previousQuitAttempts: 0,
      primaryTriggers: [],
      dailyMotivationGoal: "",
    };

    await expect(finalizeOnboarding(data)).resolves.not.toThrow();
    const user = await getOrCreateLocalUser();
    expect(user.name).toBeNull();
  });
});

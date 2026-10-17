import { getOrCreateLocalUser } from "../../src/services/database/userRepository";
import { addCigaretteLog } from "../../src/services/database/cigaretteLogRepository";
import { resetDatabase, getDb } from "../../src/services/database/client";
import { upsertSmokingProfile } from "../../src/services/database/smokingProfileRepository";
import { startNewQuitPlan, getActiveQuitPlan, getAllQuitPlans } from "../../src/services/database/quitPlanRepository";
import { createGoal, updateGoal, getGoalById } from "../../src/services/database/goalsRepository";
import { getRangeStats } from "../../src/services/statsService";

async function seed() {
  const user = await getOrCreateLocalUser();
  await upsertSmokingProfile(user.id, {
    cigarettesPerDay: 10,
    packCost: 10,
    cigarettesPerPack: 20,
    smokingYears: 5,
    quitMethod: "immediate",
    motivations: [],
    currency: "USD",
    previousQuitAttempts: 0,
    primaryTriggers: [],
    dailyMotivationGoal: null,
  });
  return user;
}

describe("audit fixes", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("getDb returns a single shared connection under concurrent calls", async () => {
    const [a, b, c] = await Promise.all([getDb(), getDb(), getDb()]);
    expect(a).toBe(b);
    expect(b).toBe(c);
  });

  it("range stats scope 'avoided' to the selected range", async () => {
    const user = await seed();
    await startNewQuitPlan(user.id, new Date(Date.now() - 10 * 86400000).toISOString());

    const today = await getRangeStats(user.id, "today");
    const all = await getRangeStats(user.id, "all");
    // 10 cigs/day: all-time (~10 days) must clearly exceed today's partial day.
    expect(all.cigarettesAvoided).toBeGreaterThanOrEqual(99);
    expect(today.cigarettesAvoided).toBeLessThanOrEqual(10);
    expect(all.cigarettesAvoided).toBeGreaterThan(today.cigarettesAvoided);
  });

  it("counts non-relapse logged cigarettes as smoked", async () => {
    const user = await seed();
    await startNewQuitPlan(user.id, new Date(Date.now() - 86400000).toISOString());
    await addCigaretteLog(user.id, {
      timestamp: new Date().toISOString(),
      trigger: "habit",
      location: null,
      mood: null,
      notes: null,
      isRelapse: false,
    });
    const stats = await getRangeStats(user.id, "all");
    expect(stats.cigarettesSmoked).toBe(1);
  });

  it("startNewQuitPlan leaves exactly one active plan and keeps history", async () => {
    const user = await seed();
    await startNewQuitPlan(user.id, new Date().toISOString());
    await startNewQuitPlan(user.id, new Date().toISOString());
    const plans = await getAllQuitPlans(user.id);
    expect(plans).toHaveLength(2);
    expect(plans.filter((p) => p.active)).toHaveLength(1);
    expect(await getActiveQuitPlan(user.id)).not.toBeNull();
  });

  it("clears completed_at when a completed goal is resumed", async () => {
    const user = await seed();
    const goal = await createGoal(user.id, { type: "money_saved", title: "Save", targetValue: 10 });
    await updateGoal(goal.id, { status: "completed" });
    expect((await getGoalById(goal.id))?.completedAt).not.toBeNull();
    await updateGoal(goal.id, { status: "active" });
    expect((await getGoalById(goal.id))?.completedAt).toBeNull();
  });
});

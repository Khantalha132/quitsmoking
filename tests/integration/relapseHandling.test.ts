import { getOrCreateLocalUser } from "../../src/services/database/userRepository";
import { startNewQuitPlan, getActiveQuitPlan, getAllQuitPlans } from "../../src/services/database/quitPlanRepository";
import { recordRelapse, startFresh, getRelapseHistory } from "../../src/services/database/relapseRepository";
import { getCigaretteLogs } from "../../src/services/database/cigaretteLogRepository";
import { resetDatabase } from "../../src/services/database/client";

describe("relapse handling integration", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("records a relapse, logs the cigarette, and deactivates the old plan without deleting it", async () => {
    const user = await getOrCreateLocalUser();
    await startNewQuitPlan(user.id, new Date(Date.now() - 86400000 * 5).toISOString());

    await recordRelapse(user.id, "stress", "Rough day");
    await startFresh(user.id);

    const allPlans = await getAllQuitPlans(user.id);
    expect(allPlans.length).toBeGreaterThanOrEqual(2);
    expect(allPlans.filter((p) => p.active)).toHaveLength(1);

    const activePlan = await getActiveQuitPlan(user.id);
    expect(activePlan).not.toBeNull();

    const relapses = await getRelapseHistory(user.id);
    expect(relapses).toHaveLength(1);
    expect(relapses[0].trigger).toBe("stress");
    expect(relapses[0].streakLengthAtRelapseSeconds).toBeGreaterThan(0);

    // The relapse must also appear as a cigarette log for historical counts.
    const cigLogs = await getCigaretteLogs(user.id);
    expect(cigLogs.filter((l) => l.isRelapse)).toHaveLength(1);
  });

  it("never deletes prior relapse history on subsequent relapses", async () => {
    const user = await getOrCreateLocalUser();
    await startNewQuitPlan(user.id, new Date().toISOString());

    await recordRelapse(user.id, "alcohol", null);
    await startFresh(user.id);
    await recordRelapse(user.id, "work", null);
    await startFresh(user.id);

    const relapses = await getRelapseHistory(user.id);
    expect(relapses).toHaveLength(2);
  });
});

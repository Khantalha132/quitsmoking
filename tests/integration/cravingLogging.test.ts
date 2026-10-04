import { getOrCreateLocalUser } from "../../src/services/database/userRepository";
import { addCravingLog, getCravingLogs, getTodayCravingCount } from "../../src/services/database/cravingLogRepository";
import { resetDatabase } from "../../src/services/database/client";

describe("craving logging integration", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("logs a resisted craving with a technique used", async () => {
    const user = await getOrCreateLocalUser();
    await addCravingLog(user.id, {
      timestamp: new Date().toISOString(),
      intensity: 4,
      outcome: "resisted",
      techniqueUsed: "breathing",
      trigger: "stress",
      mood: null,
    });

    const logs = await getCravingLogs(user.id);
    expect(logs).toHaveLength(1);
    expect(logs[0].outcome).toBe("resisted");
    expect(logs[0].techniqueUsed).toBe("breathing");
  });

  it("counts today's cravings correctly", async () => {
    const user = await getOrCreateLocalUser();
    await addCravingLog(user.id, {
      timestamp: new Date().toISOString(),
      intensity: 2,
      outcome: "resisted",
      techniqueUsed: null,
      trigger: null,
      mood: null,
    });
    await addCravingLog(user.id, {
      timestamp: new Date().toISOString(),
      intensity: 3,
      outcome: "smoked",
      techniqueUsed: null,
      trigger: "boredom",
      mood: null,
    });

    const count = await getTodayCravingCount(user.id);
    expect(count).toBe(2);
  });
});

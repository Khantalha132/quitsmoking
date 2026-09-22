import { getOrCreateLocalUser } from "../../src/services/database/userRepository";
import { addCigaretteLog, getCigaretteLogs } from "../../src/services/database/cigaretteLogRepository";
import { resetDatabase } from "../../src/services/database/client";

describe("cigarette logging integration", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it("logs a cigarette with trigger/location/mood/notes and retrieves it", async () => {
    const user = await getOrCreateLocalUser();

    await addCigaretteLog(user.id, {
      timestamp: new Date().toISOString(),
      trigger: "stress",
      location: "Work",
      mood: "bad",
      notes: "Tough meeting",
      isRelapse: false,
    });

    const logs = await getCigaretteLogs(user.id);
    expect(logs).toHaveLength(1);
    expect(logs[0].trigger).toBe("stress");
    expect(logs[0].location).toBe("Work");
    expect(logs[0].isRelapse).toBe(false);
  });

  it("filters logs by a date range", async () => {
    const user = await getOrCreateLocalUser();
    const yesterday = new Date(Date.now() - 86400000 * 2).toISOString();
    const today = new Date().toISOString();

    await addCigaretteLog(user.id, {
      timestamp: yesterday,
      trigger: "habit",
      location: null,
      mood: null,
      notes: null,
      isRelapse: false,
    });
    await addCigaretteLog(user.id, {
      timestamp: today,
      trigger: "coffee",
      location: null,
      mood: null,
      notes: null,
      isRelapse: false,
    });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const recentOnly = await getCigaretteLogs(user.id, {
      from: startOfToday.toISOString(),
      to: new Date().toISOString(),
    });
    expect(recentOnly).toHaveLength(1);
    expect(recentOnly[0].trigger).toBe("coffee");
  });
});

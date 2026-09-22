import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { NotificationSetting } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  morning_motivation_enabled: number;
  morning_motivation_time: string;
  craving_reminder_enabled: number;
  milestone_alerts_enabled: number;
  savings_alerts_enabled: number;
}

function fromRow(row: Row): NotificationSetting {
  return {
    id: row.id,
    userId: row.user_id,
    morningMotivationEnabled: !!row.morning_motivation_enabled,
    morningMotivationTime: row.morning_motivation_time,
    cravingReminderEnabled: !!row.craving_reminder_enabled,
    milestoneAlertsEnabled: !!row.milestone_alerts_enabled,
    savingsAlertsEnabled: !!row.savings_alerts_enabled,
  };
}

export async function getNotificationSettings(userId: string): Promise<NotificationSetting> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>(
    "SELECT * FROM notification_settings WHERE user_id = ? LIMIT 1;",
    [userId]
  );
  if (row) return fromRow(row);

  const id = generateId();
  await db.runAsync(
    `INSERT INTO notification_settings
      (id, user_id, morning_motivation_enabled, morning_motivation_time, craving_reminder_enabled, milestone_alerts_enabled, savings_alerts_enabled)
     VALUES (?, ?, 1, '08:00', 1, 1, 1);`,
    [id, userId]
  );
  return {
    id,
    userId,
    morningMotivationEnabled: true,
    morningMotivationTime: "08:00",
    cravingReminderEnabled: true,
    milestoneAlertsEnabled: true,
    savingsAlertsEnabled: true,
  };
}

export async function updateNotificationSettings(
  userId: string,
  patch: Partial<Omit<NotificationSetting, "id" | "userId">>
): Promise<NotificationSetting> {
  const current = await getNotificationSettings(userId);
  const merged = { ...current, ...patch };
  const db = await getDb();
  await db.runAsync(
    `UPDATE notification_settings SET
      morning_motivation_enabled = ?,
      morning_motivation_time = ?,
      craving_reminder_enabled = ?,
      milestone_alerts_enabled = ?,
      savings_alerts_enabled = ?
     WHERE user_id = ?;`,
    [
      merged.morningMotivationEnabled ? 1 : 0,
      merged.morningMotivationTime,
      merged.cravingReminderEnabled ? 1 : 0,
      merged.milestoneAlertsEnabled ? 1 : 0,
      merged.savingsAlertsEnabled ? 1 : 0,
      userId,
    ]
  );
  return merged;
}

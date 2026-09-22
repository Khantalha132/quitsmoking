import { getOrCreateLocalUser, updateUser } from "../../services/database/userRepository";
import { upsertSmokingProfile } from "../../services/database/smokingProfileRepository";
import { startNewQuitPlan } from "../../services/database/quitPlanRepository";
import { getNotificationSettings } from "../../services/database/notificationSettingsRepository";
import { applyNotificationSettings } from "../../services/notifications/notificationService";
import { getTodayMotivationalMessage } from "../../constants/content";
import type { OnboardingData } from "./OnboardingContext";

/**
 * Commits the full onboarding wizard to persistent storage in one place,
 * so every screen just collects data in memory (OnboardingContext) and
 * only this final step touches the database.
 */
export async function finalizeOnboarding(data: OnboardingData): Promise<void> {
  const user = await getOrCreateLocalUser();

  if (data.name || data.email) {
    await updateUser(user.id, {
      name: data.name || null,
      email: data.email || null,
    });
  }

  await upsertSmokingProfile(user.id, {
    cigarettesPerDay: data.cigarettesPerDay,
    packCost: data.packCost,
    cigarettesPerPack: data.cigarettesPerPack,
    smokingYears: data.smokingYears,
    quitMethod: data.quitMethod,
    motivations: data.motivations,
    currency: "USD",
    previousQuitAttempts: data.previousQuitAttempts,
    primaryTriggers: data.primaryTriggers,
    dailyMotivationGoal: data.dailyMotivationGoal.trim() || null,
  });

  await startNewQuitPlan(user.id, data.quitDate);

  // Best-effort: notification permission may be denied, which must never
  // block onboarding completion.
  try {
    const settings = await getNotificationSettings(user.id);
    await applyNotificationSettings(settings, getTodayMotivationalMessage());
  } catch {
    // Non-fatal — user can enable notifications later from Settings.
  }
}

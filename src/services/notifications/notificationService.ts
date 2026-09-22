import { Platform } from "react-native";
import type * as NotificationsModule from "expo-notifications";
import type { NotificationSetting } from "../../types/models";

/**
 * Local notification scheduling (morning motivation, milestone alerts,
 * savings alerts, craving reminders) — no remote push involved anywhere
 * in this service. Still, `expo-notifications` itself throws
 * SYNCHRONOUSLY, at MODULE LOAD TIME, when run inside Expo Go on
 * Android (SDK 53+): its own build/DevicePushTokenAutoRegistration.fx.js
 * calls addPushTokenListener(...) unconditionally at the top level of
 * the package, which internally checks for Expo Go and throws. This
 * happens the instant the package is imported — before any code in
 * THIS file runs — so a try/catch around a function call here can
 * never catch it; only deferring the import itself can.
 *
 * The fix: never `import * as Notifications from "expo-notifications"`
 * statically (that line alone crashes the app on Android/Expo Go,
 * taking down onboarding and settings with it, since they're upstream
 * importers of this file). Instead, lazily `require(...)` it the first
 * time a notification function is actually called, inside a try/catch
 * that turns the throw into a normal "notifications unavailable"
 * fallback. A deferred `require()` inside a function — not an async
 * `import()` — is the pattern Metro/Hermes reliably supports for this;
 * async dynamic `import()` risks its own bundler edge cases here.
 * `import type` below is compile-time only and is erased entirely — it
 * never triggers the runtime side effect. A real development build or
 * production build does not hit this at all.
 */
let cachedModule: typeof NotificationsModule | null = null;
let loadFailed = false;

function getNotifications(): typeof NotificationsModule | null {
  if (loadFailed) return null;
  if (cachedModule) return cachedModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod: typeof NotificationsModule = require("expo-notifications");
    try {
      mod.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: false,
          shouldSetBadge: false,
        }),
      });
    } catch {
      // Non-fatal — handler setup failing doesn't mean scheduling will.
    }
    cachedModule = mod;
    return mod;
  } catch {
    loadFailed = true;
    return null;
  }
}

const CATEGORY = {
  MORNING: "morning-motivation",
  CRAVING: "craving-reminder",
  MILESTONE: "milestone-alert",
  SAVINGS: "savings-alert",
} as const;

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = getNotifications();
  if (!Notifications) return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === "granted") return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  } catch {
    return false;
  }
}

export async function configureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Quit Smoking Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 150, 100, 150],
    });
  } catch {
    // Non-fatal — reminders just won't have a configured channel.
  }
}

/** Cancels every previously scheduled notification in each managed category. */
async function cancelCategory(identifierPrefix: string) {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const toCancel = scheduled.filter((n) => n.identifier.startsWith(identifierPrefix));
    await Promise.all(toCancel.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  } catch {
    // Non-fatal.
  }
}

/** Schedules (or reschedules) the daily morning motivation notification. */
export async function scheduleMorningMotivation(time: string, message: string): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await cancelCategory(CATEGORY.MORNING);
    const [hour, minute] = time.split(":").map(Number);
    await Notifications.scheduleNotificationAsync({
      identifier: `${CATEGORY.MORNING}-daily`,
      content: {
        title: "Good morning ☀️",
        body: message,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  } catch {
    // Non-fatal — see file header note on Expo Go/Android.
  }
}

export async function scheduleMilestoneAlert(title: string, body: string, fireDate: Date) {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `${CATEGORY.MILESTONE}-${fireDate.getTime()}`,
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireDate,
      },
    });
  } catch {
    // Non-fatal.
  }
}

export async function sendImmediateSavingsAlert(amountFormatted: string) {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `${CATEGORY.SAVINGS}-${Date.now()}`,
      content: {
        title: "Savings milestone 💰",
        body: `You've saved ${amountFormatted} by not smoking.`,
      },
      trigger: null,
    });
  } catch {
    // Non-fatal.
  }
}

/**
 * Applies a full NotificationSetting: enables/disables and reschedules
 * each managed notification category to match the user's preferences.
 */
export async function applyNotificationSettings(
  settings: NotificationSetting,
  morningMessage: string
): Promise<void> {
  const granted = await requestNotificationPermissions();
  if (!granted) return;
  await configureAndroidChannel();

  if (settings.morningMotivationEnabled) {
    await scheduleMorningMotivation(settings.morningMotivationTime, morningMessage);
  } else {
    await cancelCategory(CATEGORY.MORNING);
  }

  if (!settings.cravingReminderEnabled) {
    await cancelCategory(CATEGORY.CRAVING);
  }
  if (!settings.milestoneAlertsEnabled) {
    await cancelCategory(CATEGORY.MILESTONE);
  }
  if (!settings.savingsAlertsEnabled) {
    await cancelCategory(CATEGORY.SAVINGS);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Non-fatal.
  }
}

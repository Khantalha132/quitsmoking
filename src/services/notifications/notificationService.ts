import { Platform } from "react-native";
import type { NotificationSetting } from "../../types/models";
import { isExpoGo } from "../../utils/runtimeEnv";

/**
 * expo-notifications removes remote push from Expo Go (SDK 53+).
 * Never require the package in Expo Go.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type NotificationsApi = any;

let cachedModule: NotificationsApi | null | undefined;
let loadAttempted = false;

function getNotifications(): NotificationsApi | null {
  if (isExpoGo()) return null;
  if (loadAttempted) return cachedModule ?? null;
  loadAttempted = true;

  try {
    // Only reached outside Expo Go. Still wrap — some environments mis-detect.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("expo-notifications");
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
      /* non-fatal */
    }
    cachedModule = mod;
    return mod;
  } catch {
    cachedModule = null;
    return null;
  }
}

/** True when local notifications can be scheduled (dev client / production). */
export function areNotificationsAvailable(): boolean {
  return getNotifications() != null;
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
      name: "Default",
      importance: Notifications.AndroidImportance?.DEFAULT ?? 3,
    });
  } catch {
    /* ignore */
  }
}

function parseTime(hhmm: string): { hour: number; minute: number } {
  const [h, m] = hhmm.split(":").map((x: string) => parseInt(x, 10));
  // `h || 8` would turn a valid midnight (00:xx) into 08:xx, so test for NaN.
  const hour = Number.isNaN(h) || h < 0 || h > 23 ? 8 : h;
  const minute = Number.isNaN(m) || m < 0 || m > 59 ? 0 : m;
  return { hour, minute };
}

export async function applyNotificationSettings(
  settings: NotificationSetting,
  morningBody: string
): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;

  try {
    // Turning reminders off must always clear what is already scheduled,
    // and must not pop a permission prompt just to cancel.
    if (!settings.morningMotivationEnabled) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return;
    }

    await configureAndroidChannel();
    const granted = await requestNotificationPermissions();
    if (!granted) return;

    await Notifications.cancelAllScheduledNotificationsAsync();

    if (settings.morningMotivationEnabled) {
      const { hour, minute } = parseTime(settings.morningMotivationTime || "08:00");
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Your smoke-free day starts now",
          body: morningBody,
          categoryIdentifier: CATEGORY.MORNING,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes?.DAILY ?? "daily",
          hour,
          minute,
        },
      });
    }

    // Other categories can be extended similarly when product needs them.
  } catch {
    /* Expo Go / permission / OEM quirks — never crash the app */
  }
}

export async function cancelAllNotifications(): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    /* ignore */
  }
}

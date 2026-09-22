import React, { useEffect, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { router } from "expo-router";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Card } from "../../src/components/ui/Card";
import { Button } from "../../src/components/ui/Button";
import { ToggleRow } from "../../src/components/ui/ToggleRow";
import { Chip } from "../../src/components/ui/Chip";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import {
  getNotificationSettings,
  updateNotificationSettings,
} from "../../src/services/database/notificationSettingsRepository";
import { applyNotificationSettings } from "../../src/services/notifications/notificationService";
import { getTodayMotivationalMessage } from "../../src/constants/content";
import { buildDataExport } from "../../src/services/export/dataExportService";
import { deleteAllUserData } from "../../src/services/database/userRepository";
import { resetDatabase } from "../../src/services/database/client";
import {
  isAppLockEnabled,
  isBiometricHardwareAvailable,
  setAppLockEnabled,
  authenticateWithBiometrics,
} from "../../src/services/biometricAuthService";
import type { NotificationSetting, Theme } from "../../src/types/models";

const THEME_OPTIONS: { key: Theme; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
  { key: "system", label: "System" },
];

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text variant="h3" style={{ marginBottom: 4 }}>
      {children}
    </Text>
  );
}

export default function SettingsScreen() {
  const { colors, mode, setMode, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [notif, setNotif] = useState<NotificationSetting | null>(null);
  const [exporting, setExporting] = useState(false);
  const [appLockEnabled, setAppLockEnabledState] = useState(false);
  const [biometricsAvailable, setBiometricsAvailable] = useState(true);

  useEffect(() => {
    (async () => {
      setAppLockEnabledState(await isAppLockEnabled());
      setBiometricsAvailable(await isBiometricHardwareAvailable());
    })();
  }, []);

  const handleToggleAppLock = async (value: boolean) => {
    if (value) {
      // Confirm the device can actually unlock before enabling — never
      // let the user lock themselves out with no way back in.
      const success = await authenticateWithBiometrics();
      if (!success) {
        Alert.alert(
          "Couldn't verify biometrics",
          "App Lock wasn't enabled because we couldn't confirm your device's biometric unlock is working."
        );
        return;
      }
    }
    await setAppLockEnabled(value);
    setAppLockEnabledState(value);
  };

  useEffect(() => {
    if (!user) return;
    (async () => setNotif(await getNotificationSettings(user.id)))();
  }, [user]);

  const patchNotif = async (patch: Partial<NotificationSetting>) => {
    if (!user) return;
    const updated = await updateNotificationSettings(user.id, patch);
    setNotif(updated);
    try {
      await applyNotificationSettings(updated, getTodayMotivationalMessage());
    } catch {
      // Permission denied or scheduling failed — settings are still saved.
    }
  };

  const handleExport = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const data = await buildDataExport(user);
      const file = new File(Paths.cache, `quit-smoking-export-${Date.now()}.json`);
      file.write(JSON.stringify(data, null, 2));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: "application/json" });
      } else {
        Alert.alert("Export saved", `Saved to ${file.uri}`);
      }
    } catch {
      Alert.alert("Export failed", "We couldn't export your data. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const handleResetProgress = () => {
    Alert.alert(
      "Reset progress?",
      "This clears all logs, streaks, and achievements but keeps your account. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetDatabase();
            router.replace("/(onboarding)/welcome");
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete account and all data?",
      "This permanently deletes everything stored on this device. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: async () => {
            await deleteAllUserData();
            router.replace("/(onboarding)/welcome");
          },
        },
      ]
    );
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back">
            <ChevronLeft size={24} color={colors.textPrimary} />
          </Pressable>
          <Text variant="h1">Settings</Text>
        </View>

        <Card>
          <SectionTitle>Appearance</SectionTitle>
          <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
            {THEME_OPTIONS.map((opt) => (
              <Chip key={opt.key} label={opt.label} selected={mode === opt.key} onPress={() => setMode(opt.key)} />
            ))}
          </View>
        </Card>

        {notif && (
          <Card>
            <SectionTitle>Notifications</SectionTitle>
            <ToggleRow
              label="Morning Motivation"
              description={`Daily at ${notif.morningMotivationTime}`}
              value={notif.morningMotivationEnabled}
              onValueChange={(v) => patchNotif({ morningMotivationEnabled: v })}
            />
            <ToggleRow
              label="Craving Reminders"
              value={notif.cravingReminderEnabled}
              onValueChange={(v) => patchNotif({ cravingReminderEnabled: v })}
            />
            <ToggleRow
              label="Milestone Alerts"
              value={notif.milestoneAlertsEnabled}
              onValueChange={(v) => patchNotif({ milestoneAlertsEnabled: v })}
            />
            <ToggleRow
              label="Savings Alerts"
              value={notif.savingsAlertsEnabled}
              onValueChange={(v) => patchNotif({ savingsAlertsEnabled: v })}
            />
          </Card>
        )}

        <Card>
          <SectionTitle>Privacy</SectionTitle>
          <ToggleRow
            label="App Lock"
            description={
              biometricsAvailable
                ? "Require Face ID / Touch ID to open the app"
                : "Your device doesn't have biometrics set up"
            }
            value={appLockEnabled}
            onValueChange={handleToggleAppLock}
          />
        </Card>

        <Card>
          <SectionTitle>Data</SectionTitle>
          <Pressable
            onPress={handleExport}
            style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.md }}
          >
            <Text variant="bodyMedium">{exporting ? "Exporting…" : "Export My Data"}</Text>
            <ChevronRight size={18} color={colors.textTertiary} />
          </Pressable>
        </Card>

        <Card>
          <SectionTitle>Legal</SectionTitle>
          <Text variant="body" color="secondary" style={{ marginTop: spacing.sm }}>
            This app provides general wellness information and self-tracking tools. It is not a medical
            device and does not diagnose, treat, or cure any condition, and it does not guarantee specific
            health outcomes. If you have questions about quitting smoking, nicotine replacement therapy, or
            any health concern, please consult a qualified healthcare professional.
          </Text>
        </Card>

        <Card>
          <SectionTitle>Danger Zone</SectionTitle>
          <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
            <Button label="Reset Progress" variant="secondary" onPress={handleResetProgress} />
            <Button label="Delete Account & All Data" variant="danger" onPress={handleDeleteAccount} />
          </View>
        </Card>
      </View>
    </Screen>
  );
}

import React, { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight, Crown, Settings as SettingsIcon } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Card } from "../../src/components/ui/Card";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { getSmokingProfile } from "../../src/services/database/smokingProfileRepository";
import { getActiveQuitPlan } from "../../src/services/database/quitPlanRepository";
import { authService } from "../../src/services/auth/authService";
import { useToast } from "../../src/components/ui/Toast";
import { MOTIVATION_REASON_LABELS } from "../../src/constants/content";
import type { SmokingProfile, QuitPlan } from "../../src/types/models";

function ProfileRow({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  const { colors, spacing } = useAppTheme();
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      onPress={onPress}
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: spacing.md,
      }}
    >
      <Text variant="body" color="secondary">
        {label}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs, flexShrink: 1 }}>
        <Text variant="bodyMedium" numberOfLines={1} style={{ maxWidth: 180, textAlign: "right" }}>
          {value}
        </Text>
        {onPress && <ChevronRight size={16} color={colors.textTertiary} />}
      </View>
    </Wrapper>
  );
}

export default function ProfileScreen() {
  const { colors, spacing } = useAppTheme();
  const { user, reload } = useCurrentUser();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<SmokingProfile | null>(null);
  const [plan, setPlan] = useState<QuitPlan | null>(null);
  const isSignedIn = !!user && user.authProvider !== "none";

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  useEffect(() => {
    if (!user) return;
    (async () => {
      setProfile(await getSmokingProfile(user.id));
      setPlan(await getActiveQuitPlan(user.id));
    })();
  }, [user]);

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: colors.primaryMuted,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text variant="h1" color="primary">
              {(user?.name || "?").charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text variant="h2">{user?.name || "Guest"}</Text>
            <Text variant="body" color="secondary">
              {user?.email || "No account — local only"}
            </Text>
          </View>
        </View>

        {!isSignedIn ? (
          <Pressable onPress={() => router.push("/auth-login" as any)}>
            <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text variant="bodyMedium">Sign in or create an account</Text>
                <Text variant="caption" color="secondary">
                  Your quit data stays on this device; cloud sync is not enabled.
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textTertiary} />
            </Card>
          </Pressable>
        ) : null}

        {isSignedIn ? (
          <Button
            label="Sign Out"
            variant="secondary"
            onPress={async () => {
              await authService.signOut();
              await reload();
              showToast("Signed out. Your local quit data is still here.", "info");
            }}
          />
        ) : null}

        {!user?.isPremium && (
          <Pressable onPress={() => router.push("/premium")}>
            <Card style={{ backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <Crown color={colors.onPrimary} size={22} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyMedium" color="onPrimary">
                  Upgrade to Premium
                </Text>
                <Text variant="caption" color="onPrimary" style={{ opacity: 0.85 }}>
                  Unlock AI Quit Coach, advanced analytics, and more
                </Text>
              </View>
              <ChevronRight color={colors.onPrimary} size={18} />
            </Card>
          </Pressable>
        )}

        <Card>
          <Text variant="h3" style={{ marginBottom: spacing.sm }}>
            Quit Plan
          </Text>
          <ProfileRow
            label="Quit Date"
            value={plan ? new Date(plan.quitDate).toLocaleDateString() : "—"}
          />
          <ProfileRow label="Daily Cigarettes" value={profile ? `${profile.cigarettesPerDay}` : "—"} />
          <ProfileRow label="Cigarette Cost" value={profile ? `$${profile.packCost}` : "—"} />
          <ProfileRow label="Smoking Years" value={profile ? `${profile.smokingYears}` : "—"} />
          <ProfileRow
            label="Quit Method"
            value={
              profile?.quitMethod === "immediate"
                ? "Quit immediately"
                : profile?.quitMethod === "gradual"
                ? "Gradual reduction"
                : "Not sure"
            }
          />
          <ProfileRow
            label="Motivations"
            value={profile?.motivations.map((m) => MOTIVATION_REASON_LABELS[m]).join(", ") || "—"}
          />
        </Card>

        <Pressable onPress={() => router.push("/settings")}>
          <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
            <SettingsIcon size={20} color={colors.textSecondary} />
            <Text variant="bodyMedium" style={{ flex: 1 }}>
              Settings
            </Text>
            <ChevronRight size={18} color={colors.textTertiary} />
          </Card>
        </Pressable>
      </View>
    </Screen>
  );
}

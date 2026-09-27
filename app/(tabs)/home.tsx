import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Cigarette, DollarSign, Flame, HeartPulse } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { StatCard } from "../../src/components/dashboard/StatCard";
import { SmokeFreeTimeCard } from "../../src/components/dashboard/SmokeFreeTimeCard";
import { LevelBadge } from "../../src/components/dashboard/LevelBadge";
import { ProgressRing } from "../../src/components/charts/ProgressRing";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useDashboardStats } from "../../src/hooks/useDashboardStats";
import { getSmokingProfile } from "../../src/services/database/smokingProfileRepository";
import { getTodayMotivationalMessage } from "../../src/constants/content";
import { BannerAdSlot } from "../../src/components/ads/BannerAd";

export default function HomeScreen() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { stats, loading } = useDashboardStats(user?.id);
  const [dailyGoal, setDailyGoal] = useState<string | null>(null);
  const message = getTodayMotivationalMessage();

  useEffect(() => {
    if (!user) return;
    (async () => {
      const profile = await getSmokingProfile(user.id);
      setDailyGoal(profile?.dailyMotivationGoal ?? null);
    })();
  }, [user]);

  if (loading || !stats) {
    return (
      <Screen>
        <Text variant="body" color="secondary">
          Loading your dashboard…
        </Text>
      </Screen>
    );
  }

  if (!stats.hasActivePlan) {
    return (
      <Screen>
        <Card>
          <Text variant="h2" style={{ marginBottom: spacing.sm }}>
            No active quit plan
          </Text>
          <Text variant="body" color="secondary">
            It looks like your quit plan data is missing. Try restarting onboarding from Profile → Settings.
          </Text>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: spacing.lg }}>
        <View>
          <Text variant="caption" color="secondary">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </Text>
          <Text variant="h1">
            {user?.name ? `Welcome back, ${user.name}` : "Welcome back"}
          </Text>
        </View>

        <SmokeFreeTimeCard elapsed={stats.elapsed} />

        <LevelBadge bestStreakDays={stats.bestStreakDays} />

        {dailyGoal && (
          <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.primary }}>
            <Text variant="caption" color="secondary">
              Today's Goal
            </Text>
            <Text variant="bodyMedium">{dailyGoal}</Text>
          </Card>
        )}

        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <StatCard
            label="Cigarettes Not Smoked"
            value={stats.cigarettesAvoided.toLocaleString()}
            icon={<Cigarette size={16} color={colors.textSecondary} />}
          />
          <StatCard
            label="Money Saved"
            value={`$${stats.moneySaved.total.toFixed(2)}`}
            icon={<DollarSign size={16} color={colors.textSecondary} />}
            accentColor={colors.success}
          />
        </View>

        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <StatCard
            label="Current Streak"
            value={`${stats.currentStreakDays} Day${stats.currentStreakDays === 1 ? "" : "s"}`}
            icon={<Flame size={16} color={colors.textSecondary} />}
          />
          <StatCard
            label="Today's Cravings"
            value={`${stats.todayCravingCount}`}
            icon={<HeartPulse size={16} color={colors.textSecondary} />}
          />
        </View>

        {stats.nextMilestone && (
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.lg }}>
              <ProgressRing percent={stats.nextMilestone.percent} size={88} strokeWidth={8} />
              <View style={{ flex: 1 }}>
                <Text variant="caption" color="secondary">
                  Next Health Milestone
                </Text>
                <Text variant="h3">{stats.nextMilestone.title}</Text>
                <Text variant="caption" color="tertiary" numberOfLines={2}>
                  {stats.nextMilestone.description}
                </Text>
              </View>
            </View>
          </Card>
        )}

        <Card style={{ backgroundColor: colors.primaryMuted }}>
          <Text variant="bodyMedium" style={{ fontStyle: "italic" }}>
            "{message}"
          </Text>
        </Card>

        <BannerAdSlot />

        <Button
          label="CRAVING NOW?"
          variant="danger"
          onPress={() => router.push("/craving")}
          accessibilityHint="Opens emergency craving support tools"
        />

        <Button
          label="Talk to Quit Coach"
          variant="secondary"
          onPress={() => router.push("/coach")}
          accessibilityHint="Opens a supportive chat assistant"
        />
      </View>
    </Screen>
  );
}

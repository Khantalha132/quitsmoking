import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Cigarette, DollarSign, Flame, HeartPulse, Target } from "lucide-react-native";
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
import { getGoals, getGoalProgress } from "../../src/services/database/goalsRepository";
import type { UserGoal } from "../../src/types/models";

export default function HomeScreen() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { stats, loading } = useDashboardStats(user?.id);
  const [dailyGoal, setDailyGoal] = useState<string | null>(null);
  const [primaryGoal, setPrimaryGoal] = useState<UserGoal | null>(null);
  const message = getTodayMotivationalMessage();

  useEffect(() => {
    if (!user) return;
    (async () => {
      const profile = await getSmokingProfile(user.id);
      setDailyGoal(profile?.dailyMotivationGoal ?? null);
      const goals = await getGoals(user.id, { status: "active" });
      setPrimaryGoal(goals[0] ?? null);
    })();
  }, [user, stats?.currentStreakDays]);

  if (loading || !stats) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.md, paddingVertical: 48 }}>
          <Text variant="h3">Preparing your dashboard</Text>
          <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
            Calculating smoke-free time, savings, and milestones from your data…
          </Text>
        </View>
      </Screen>
    );
  }

  if (!stats.hasActivePlan) {
    return (
      <Screen>
        <Card style={{ gap: spacing.md }}>
          <Text variant="h2">Build your smoke-free plan</Text>
          <Text variant="body" color="secondary">
            Tell us about your smoking habits and set a quit date. Your dashboard will show days
            smoke-free, money saved, and milestones from that moment.
          </Text>
          <Button
            label="Start your plan"
            onPress={() => router.replace("/(onboarding)/smoking-info")}
          />
        </Card>
      </Screen>
    );
  }

  const days = stats.currentStreakDays;
  const goalProgress = primaryGoal
    ? getGoalProgress(primaryGoal, {
        moneySavedTotal: stats.moneySaved.total,
        currentStreakDays: stats.currentStreakDays,
        cigarettesAvoided: stats.cigarettesAvoided,
      })
    : null;

  return (
    <Screen>
      <View style={{ gap: spacing.lg }}>
        {/* WHERE AM I */}
        <View>
          <Text variant="caption" color="secondary">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </Text>
          <Text variant="h1">
            Day {days} of your smoke-free journey
          </Text>
          <Text variant="body" color="secondary">
            {user?.name ? `Keep going, ${user.name}.` : "Every hour counts."}
          </Text>
        </View>

        <SmokeFreeTimeCard elapsed={stats.elapsed} />

        <LevelBadge bestStreakDays={stats.bestStreakDays} />

        {/* WHAT HAVE I ACHIEVED */}
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <StatCard
            label="Cigarettes Avoided"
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
            value={`${stats.currentStreakDays}d`}
            icon={<Flame size={16} color={colors.textSecondary} />}
          />
          <StatCard
            label="Today's Cravings"
            value={`${stats.todayCravingCount}`}
            icon={<HeartPulse size={16} color={colors.textSecondary} />}
          />
        </View>

        {/* WHAT IS NEXT */}
        {stats.nextMilestone && (
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.lg }}>
              <ProgressRing percent={stats.nextMilestone.percent} size={88} strokeWidth={8} />
              <View style={{ flex: 1 }}>
                <Text variant="caption" color="secondary">
                  Next milestone
                </Text>
                <Text variant="h3">{stats.nextMilestone.title}</Text>
                <Text variant="caption" color="tertiary" numberOfLines={2}>
                  {stats.nextMilestone.description}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* CURRENT GOAL */}
        {primaryGoal && goalProgress ? (
          <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.primary }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Target size={18} color={colors.primary} />
              <Text variant="caption" color="secondary">
                Active goal
              </Text>
            </View>
            <Text variant="bodyMedium" style={{ marginTop: 4 }}>
              {primaryGoal.title}
            </Text>
            <Text variant="caption" color="secondary">
              {goalProgress.percent}% · {goalProgress.remaining} remaining
            </Text>
            <View style={{ marginTop: spacing.sm }}>
              <Button
                label="View all goals"
                variant="ghost"
                onPress={() => router.push("/(tabs)/progress")}
              />
            </View>
          </Card>
        ) : dailyGoal ? (
          <Card style={{ borderLeftWidth: 3, borderLeftColor: colors.primary }}>
            <Text variant="caption" color="secondary">
              Today's intention
            </Text>
            <Text variant="bodyMedium">{dailyGoal}</Text>
          </Card>
        ) : (
          <Card>
            <Text variant="body" color="secondary">
              Set a goal so you always know what you are working toward.
            </Text>
            <View style={{ marginTop: spacing.sm }}>
              <Button
                label="Add a goal"
                variant="secondary"
                onPress={() => router.push("/(tabs)/progress")}
              />
            </View>
          </Card>
        )}

        <Card style={{ backgroundColor: colors.primaryMuted }}>
          <Text variant="bodyMedium" style={{ fontStyle: "italic" }}>
            "{message}"
          </Text>
        </Card>

        <BannerAdSlot />

        {/* WHAT SHOULD I DO TODAY */}
        <Text variant="h3">Today's actions</Text>

        <Button
          label="I'm having a craving"
          variant="danger"
          onPress={() => router.push("/craving")}
          accessibilityHint="Opens emergency craving support"
        />

        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Button
              label="Log cigarette"
              variant="secondary"
              onPress={() => router.push("/log/cigarette")}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label="Journal"
              variant="secondary"
              onPress={() => router.push("/log/journal-entry")}
            />
          </View>
        </View>

        <Button
          label="Talk to Quit Coach"
          variant="secondary"
          onPress={() => router.push("/coach")}
        />

        {!user?.isPremium && (
          <Card style={{ backgroundColor: colors.primaryMuted, gap: spacing.sm }}>
            <Text variant="bodyMedium">Go Premium — $4.99 lifetime</Text>
            <Text variant="caption" color="secondary">
              Remove ads. Unlock advanced analytics, unlimited goals, and premium craving tools.
            </Text>
            <Button label="See Premium" onPress={() => router.push("/premium")} />
          </Card>
        )}
      </View>
    </Screen>
  );
}

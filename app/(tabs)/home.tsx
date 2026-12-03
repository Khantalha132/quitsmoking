import React, { useEffect, useState } from "react";
import { Image, Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  Bell,
  CalendarDays,
  Cigarette,
  DollarSign,
  HeartPulse,
  Mic,
  UserRound,
} from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useDashboardStats } from "../../src/hooks/useDashboardStats";
import { getGoals, getGoalProgress } from "../../src/services/database/goalsRepository";
import type { UserGoal } from "../../src/types/models";

export default function HomeScreen() {
  const { spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { stats, loading } = useDashboardStats(user?.id);
  const [primaryGoal, setPrimaryGoal] = useState<UserGoal | null>(null);
  const [journalPrompt, setJournalPrompt] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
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
    <Screen style={{ backgroundColor: "#F7F8F4" }}>
      <View style={{ gap: spacing.lg }}>
        <Card
          padded={false}
          style={{
            backgroundColor: "#174D3A",
            borderWidth: 0,
            borderRadius: 24,
            overflow: "hidden",
            padding: spacing.lg,
            paddingTop: spacing.md,
            shadowColor: "#174D3A",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.16,
            shadowRadius: 18,
            elevation: 8,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#A8C5A9", alignItems: "center", justifyContent: "center" }}>
              {user?.name ? (
                <Text variant="h3" style={{ color: "#174D3A" }}>{user.name.charAt(0).toUpperCase()}</Text>
              ) : (
                <UserRound size={21} color="#174D3A" />
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => router.push("/settings")}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}
            >
              <Bell size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text variant="h2" color="onPrimary">
            Hey {user?.name?.trim() || "there"}
          </Text>
          <Text variant="h1" color="onPrimary" style={{ marginTop: spacing.xs }}>
            You&apos;ve been smoke-free
          </Text>
          <Text variant="h1" color="onPrimary" style={{ color: "#DDF2E4" }}>
            for {days} {days === 1 ? "day" : "days"}
          </Text>
          <Text variant="caption" style={{ color: "#DCE8DF", marginTop: spacing.sm }}>
            Remember, one day at a time and you&apos;re doing great.
          </Text>

          <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.xl }}>
            <View style={{ flex: 1.15, minHeight: 92, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.11)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: spacing.md, justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text variant="h2" color="onPrimary">{days}</Text>
                <CalendarDays size={16} color="#DDF2E4" />
              </View>
              <Text variant="caption" style={{ color: "#DCE8DF" }}>Days clean</Text>
            </View>
            <View style={{ flex: 1, minHeight: 92, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.11)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: spacing.md, justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text variant="h2" color="onPrimary">{stats.todayCravingCount}</Text>
                <HeartPulse size={16} color="#DDF2E4" />
              </View>
              <Text variant="caption" style={{ color: "#DCE8DF" }}>Today&apos;s cravings</Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm }}>
            <View style={{ flex: 1.15, minHeight: 92, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.11)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: spacing.md, justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text variant="h2" color="onPrimary">${stats.moneySaved.total.toFixed(0)}</Text>
                <DollarSign size={16} color="#DDF2E4" />
              </View>
              <Text variant="caption" style={{ color: "#DCE8DF" }}>Money saved</Text>
            </View>
            <View style={{ flex: 1, minHeight: 92, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.11)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: spacing.md, justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text variant="h2" color="onPrimary">{stats.cigarettesAvoided.toLocaleString()}</Text>
                <Cigarette size={16} color="#DDF2E4" />
              </View>
              <Text variant="caption" style={{ color: "#DCE8DF" }}>Cigarettes avoided</Text>
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.xs }}>
          <Text variant="bodyMedium" color="primary">Current goal</Text>
          <Pressable
            onPress={() => router.push("/(tabs)/progress")}
            accessibilityRole="button"
            accessibilityLabel="Set new goal"
          >
            <Text variant="caption" color="primary">Set new goal +</Text>
          </Pressable>
        </View>

        <Card style={{ flexDirection: "row", alignItems: "center", borderColor: "#E4EAE5", paddingVertical: spacing.xl }}>
          <View style={{ flex: 1 }}>
            <Text variant="h3">
              {primaryGoal?.title || "Stay clean for 365 days"}
            </Text>
            <Text variant="caption" color="secondary" style={{ marginTop: spacing.xs }}>
              {primaryGoal ? `${goalProgress?.remaining || ""} remaining` : `You're ${days} days in — keep going!`}
            </Text>
          </View>
          <Text variant="h1" style={{ color: "#174D3A", marginLeft: spacing.md }}>
            {goalProgress?.percent ?? Math.min(Math.round((days / 365) * 100), 100)}%
          </Text>
        </Card>

        <View
          style={{
            height: 132,
            borderRadius: 20,
            overflow: "hidden",
            justifyContent: "center",
            alignItems: "flex-end",
          }}
        >
          <Image
            source={require("../../assets/recovery-sunrise.jpg")}
            resizeMode="cover"
            style={{ position: "absolute", width: "100%", height: "100%" }}
          />
          <View
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(16, 51, 39, 0.28)",
            }}
          />
          <Text
            variant="h2"
            style={{
              width: "68%",
              color: "#FFFFFF",
              textAlign: "right",
              paddingRight: spacing.lg,
              textShadowColor: "rgba(0,0,0,0.35)",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 3,
            }}
          >
            Recovery is about progression, not perfection
          </Text>
        </View>

        <Card style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, paddingHorizontal: spacing.md }}>
          <TextInput
            value={journalPrompt}
            onChangeText={setJournalPrompt}
            placeholder="What made you proud today?"
            placeholderTextColor="#94A39C"
            style={{ flex: 1, color: "#18352B", fontSize: 15, paddingVertical: spacing.sm }}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Record a journal entry"
            onPress={() => router.push({
              pathname: "/log/journal-entry",
              params: journalPrompt ? { text: journalPrompt } : undefined,
            })}
            style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "#174D3A", alignItems: "center", justifyContent: "center" }}
          >
            <Mic size={20} color="#FFFFFF" />
          </Pressable>
        </Card>
      </View>
    </Screen>
  );
}

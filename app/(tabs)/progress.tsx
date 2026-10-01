import React, { useCallback, useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Card } from "../../src/components/ui/Card";
import { Button } from "../../src/components/ui/Button";
import { NumberField } from "../../src/components/ui/NumberField";
import { ProgressRing } from "../../src/components/charts/ProgressRing";
import { MilestoneRow } from "../../src/components/dashboard/MilestoneRow";
import { AchievementBadge } from "../../src/components/dashboard/AchievementBadge";
import { LevelBadge } from "../../src/components/dashboard/LevelBadge";
import { GoalCard } from "../../src/components/dashboard/GoalCard";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useToast } from "../../src/components/ui/Toast";
import { ConfirmDialog } from "../../src/components/ui/ConfirmDialog";
import { useDashboardStats } from "../../src/hooks/useDashboardStats";
import { HEALTH_MILESTONES, getMilestoneProgress } from "../../src/constants/healthMilestones";
import { getAllAchievements } from "../../src/services/database/achievementsRepository";
import {
  createGoal,
  deleteGoal,
  getGoals,
  GOAL_PRESETS,
  GOAL_TYPE_LABELS,
  getGoalProgress,
  setGoalStatus,
  updateGoal,
} from "../../src/services/database/goalsRepository";
import { shareProgress } from "../../src/services/shareService";
import type { Achievement, GoalType, UserGoal } from "../../src/types/models";
import { BannerAdSlot } from "../../src/components/ads/BannerAd";
import { isFeatureGated } from "../../src/services/subscription/subscriptionService";

const FREE_GOAL_LIMIT = 3;

const GOAL_TYPES: GoalType[] = [
  "quit_completely",
  "smoke_free_days",
  "money_saved",
  "cigarettes_avoided",
  "reduce_cigarettes",
  "custom",
];

export default function ProgressScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { showToast } = useToast();
  const { stats, loading } = useDashboardStats(user?.id);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [goals, setGoals] = useState<UserGoal[]>([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState(0);
  const [goalType, setGoalType] = useState<GoalType>("smoke_free_days");
  const [savingGoal, setSavingGoal] = useState(false);
  const [deleteGoalId, setDeleteGoalId] = useState<string | null>(null);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  const loadGoals = useCallback(async () => {
    if (!user) return;
    const list = await getGoals(user.id);
    setGoals(list);
  }, [user]);

  useEffect(() => {
    (async () => {
      const list = await getAllAchievements();
      setAchievements(list);
    })();
  }, [stats?.currentStreakDays]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  // Auto-complete goals that reached target
  useEffect(() => {
    if (!stats?.hasActivePlan || goals.length === 0) return;
    (async () => {
      for (const g of goals) {
        if (g.status !== "active") continue;
        const { isComplete } = getGoalProgress(g, {
          moneySavedTotal: stats.moneySaved.total,
          currentStreakDays: stats.currentStreakDays,
          cigarettesAvoided: stats.cigarettesAvoided,
        });
        if (isComplete) {
          await setGoalStatus(g.id, "completed");
        }
      }
      await loadGoals();
    })();
  }, [stats?.moneySaved.total, stats?.currentStreakDays, stats?.cigarettesAvoided]);

  const openAddGoal = () => {
    const activeCount = goals.filter((g) => g.status === "active").length;
    if (
      !user?.isPremium &&
      activeCount >= FREE_GOAL_LIMIT &&
      isFeatureGated("advanced_analytics", false)
    ) {
      showToast(`Free plan allows ${FREE_GOAL_LIMIT} active goals. Upgrade to Premium for unlimited.`, "info");
      return;
    }
    setEditingGoalId(null);
    setGoalTitle("");
    setGoalTarget(7);
    setGoalType("smoke_free_days");
    setShowAddGoal(true);
  };

  const openEditGoal = (goal: UserGoal) => {
    setEditingGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalTarget(goal.targetValue);
    setGoalType(goal.type);
    setShowAddGoal(true);
  };

  const closeGoalForm = () => {
    setShowAddGoal(false);
    setEditingGoalId(null);
    setGoalTitle("");
    setGoalTarget(0);
  };

  const applyPreset = (preset: (typeof GOAL_PRESETS)[0]) => {
    setGoalType(preset.type);
    setGoalTitle(preset.title);
    setGoalTarget(preset.targetValue);
  };

  const handleSaveGoal = async () => {
    if (!user || !goalTitle.trim() || goalTarget <= 0) return;
    setSavingGoal(true);
    try {
      if (editingGoalId) {
        await updateGoal(editingGoalId, {
          title: goalTitle.trim(),
          targetValue: goalTarget,
          type: goalType,
        });
        showToast("Goal updated.");
      } else {
        await createGoal(user.id, {
          type: goalType,
          title: goalTitle.trim(),
          targetValue: goalTarget,
        });
        showToast("Goal created.");
      }
      closeGoalForm();
      await loadGoals();
    } finally {
      setSavingGoal(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!deleteGoalId) return;
    await deleteGoal(deleteGoalId);
    setDeleteGoalId(null);
    await loadGoals();
    showToast("Goal deleted.");
  };

  if (loading || !stats) {
    return (
      <Screen>
        <Text color="secondary">Loading…</Text>
      </Screen>
    );
  }

  const elapsedSeconds = stats.elapsed.totalSeconds;
  const goalStats = {
    moneySavedTotal: stats.moneySaved.total,
    currentStreakDays: stats.currentStreakDays,
    cigarettesAvoided: stats.cigarettesAvoided,
  };

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <View>
          <Text variant="h1">Your Progress</Text>
          <Text variant="body" color="secondary">
            Day {stats.currentStreakDays} of your smoke-free journey
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: spacing.lg, alignItems: "center" }}>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <ProgressRing
              percent={Math.min(
                100,
                (stats.currentStreakDays / Math.max(1, stats.bestStreakDays || 30)) * 100
              )}
              centerText={`${stats.currentStreakDays}`}
              label="Current Streak"
              size={110}
            />
          </Card>
          <Card style={{ flex: 1, gap: spacing.md }}>
            <View>
              <Text variant="caption" color="secondary">
                Best Streak
              </Text>
              <Text variant="h2">{stats.bestStreakDays} days</Text>
            </View>
            <View>
              <Text variant="caption" color="secondary">
                Cigarettes Avoided
              </Text>
              <Text variant="h2">{stats.cigarettesAvoided.toLocaleString()}</Text>
            </View>
            <View>
              <Text variant="caption" color="secondary">
                Money Saved
              </Text>
              <Text variant="h2">${stats.moneySaved.total.toFixed(2)}</Text>
            </View>
          </Card>
        </View>

        <LevelBadge bestStreakDays={stats.bestStreakDays} />

        <Button
          label="Share My Progress"
          variant="secondary"
          onPress={() =>
            shareProgress({
              currentStreakDays: stats.currentStreakDays,
              bestStreakDays: stats.bestStreakDays,
              cigarettesAvoided: stats.cigarettesAvoided,
              moneySaved: stats.moneySaved.total,
            })
          }
        />

        {/* —— GOALS —— */}
        <View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: spacing.md,
            }}
          >
            <Text variant="h2">Goals</Text>
            <Button
              label={showAddGoal ? "Cancel" : "+ Add Goal"}
              variant="secondary"
              onPress={showAddGoal ? closeGoalForm : openAddGoal}
            />
          </View>

          {showAddGoal && (
            <Card style={{ gap: spacing.md, marginBottom: spacing.md }}>
              <Text variant="bodyMedium">
                {editingGoalId ? "Edit goal" : "New goal"}
              </Text>

              {!editingGoalId && (
                <View style={{ gap: spacing.sm }}>
                  <Text variant="caption" color="secondary">
                    Quick presets
                  </Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {GOAL_PRESETS.map((p) => (
                      <Button
                        key={p.title}
                        label={p.title}
                        variant="ghost"
                        onPress={() => applyPreset(p)}
                      />
                    ))}
                  </View>
                </View>
              )}

              <View style={{ gap: spacing.xs }}>
                <Text variant="caption" color="secondary">
                  Goal type
                </Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {GOAL_TYPES.map((t) => (
                    <Button
                      key={t}
                      label={GOAL_TYPE_LABELS[t]}
                      variant={goalType === t ? "primary" : "secondary"}
                      onPress={() => setGoalType(t)}
                    />
                  ))}
                </View>
              </View>

              <View>
                <Text variant="caption" color="secondary" style={{ marginBottom: 6 }}>
                  Title
                </Text>
                <TextInput
                  value={goalTitle}
                  onChangeText={setGoalTitle}
                  placeholder="e.g. 30 smoke-free days"
                  placeholderTextColor={colors.textTertiary}
                  style={{
                    backgroundColor: colors.surfaceAlt,
                    borderRadius: radius.md,
                    paddingHorizontal: spacing.md,
                    paddingVertical: 12,
                    color: colors.textPrimary,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                />
              </View>

              <NumberField
                label={
                  goalType === "money_saved"
                    ? "Target amount ($)"
                    : goalType.includes("day") || goalType === "quit_completely"
                      ? "Target days"
                      : "Target value"
                }
                value={goalTarget}
                onChange={setGoalTarget}
                suffix={goalType === "money_saved" ? "$" : undefined}
              />

              <Button
                label={editingGoalId ? "Save Changes" : "Save Goal"}
                onPress={handleSaveGoal}
                loading={savingGoal}
                disabled={!goalTitle.trim() || goalTarget <= 0}
              />
            </Card>
          )}

          {goals.length === 0 && !showAddGoal ? (
            <Card>
              <Text variant="body" color="secondary">
                Set a clear target — days smoke-free, money saved, or cigarettes avoided —
                and track it here every day.
              </Text>
              <View style={{ marginTop: spacing.md }}>
                <Button label="+ Add your first goal" onPress={openAddGoal} />
              </View>
            </Card>
          ) : (
            <View style={{ gap: spacing.md }}>
              {goals.map((g) => (
                <GoalCard
                  key={g.id}
                  goal={g}
                  stats={goalStats}
                  onEdit={() => openEditGoal(g)}
                  onDelete={() => setDeleteGoalId(g.id)}
                  onPause={() => setGoalStatus(g.id, "paused").then(loadGoals)}
                  onResume={() => setGoalStatus(g.id, "active").then(loadGoals)}
                  onComplete={() =>
                    setGoalStatus(g.id, "completed").then(() => {
                      loadGoals();
                      showToast("Goal marked complete. Great work!");
                    })
                  }
                />
              ))}
            </View>
          )}
        </View>

        <BannerAdSlot />

        <View>
          <Text variant="h2" style={{ marginBottom: spacing.sm }}>
            Health Milestones
          </Text>
          <Text variant="caption" color="tertiary" style={{ marginBottom: spacing.md }}>
            Your body is progressing through the quitting journey. Recovery varies between
            individuals. This timeline is educational, not medical advice.
          </Text>
          <Card>
            {HEALTH_MILESTONES.map((m, i) => {
              const { state } = getMilestoneProgress(m, elapsedSeconds);
              return (
                <MilestoneRow
                  key={m.key}
                  title={m.title}
                  description={m.description}
                  state={state}
                  isLast={i === HEALTH_MILESTONES.length - 1}
                />
              );
            })}
          </Card>
        </View>

        <View>
          <Text variant="h2" style={{ marginBottom: spacing.md }}>
            Achievements
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {achievements.map((a) => (
              <AchievementBadge key={a.id} achievement={a} />
            ))}
          </View>
        </View>
      </View>

      <ConfirmDialog
        visible={!!deleteGoalId}
        title="Delete this goal?"
        message="This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteGoal}
        onCancel={() => setDeleteGoalId(null)}
      />
    </Screen>
  );
}

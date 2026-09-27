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
import { SavingsGoalCard } from "../../src/components/dashboard/SavingsGoalCard";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useToast } from "../../src/components/ui/Toast";
import { ConfirmDialog } from "../../src/components/ui/ConfirmDialog";
import { useDashboardStats } from "../../src/hooks/useDashboardStats";
import { HEALTH_MILESTONES, getMilestoneProgress } from "../../src/constants/healthMilestones";
import { getAllAchievements } from "../../src/services/database/achievementsRepository";
import {
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  getSavingsGoals,
  markGoalAchievedIfNeeded,
} from "../../src/services/database/savingsGoalRepository";
import { shareProgress } from "../../src/services/shareService";
import type { Achievement, SavingsGoal } from "../../src/types/models";
import { BannerAdSlot } from "../../src/components/ads/BannerAd";

export default function ProgressScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { showToast } = useToast();
  const { stats, loading } = useDashboardStats(user?.id);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState(0);
  const [savingGoal, setSavingGoal] = useState(false);
  const [deleteGoalId, setDeleteGoalId] = useState<string | null>(null);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  const loadGoals = useCallback(async () => {
    if (!user) return;
    const list = await getSavingsGoals(user.id);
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

  useEffect(() => {
    if (!stats?.hasActivePlan || goals.length === 0) return;
    goals.forEach((g) => markGoalAchievedIfNeeded(g, stats.moneySaved.total));
  }, [goals, stats?.moneySaved.total, stats?.hasActivePlan]);

  const openAddGoal = () => {
    setEditingGoalId(null);
    setGoalTitle("");
    setGoalTarget(0);
    setShowAddGoal(true);
  };

  const openEditGoal = (goal: SavingsGoal) => {
    setEditingGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalTarget(goal.targetAmount);
    setShowAddGoal(true);
  };

  const closeGoalForm = () => {
    setShowAddGoal(false);
    setEditingGoalId(null);
    setGoalTitle("");
    setGoalTarget(0);
  };

  const handleSaveGoal = async () => {
    if (!user || !goalTitle.trim() || goalTarget <= 0) return;
    setSavingGoal(true);
    try {
      if (editingGoalId) {
        await updateSavingsGoal(editingGoalId, goalTitle.trim(), goalTarget);
      } else {
        await createSavingsGoal(user.id, goalTitle.trim(), goalTarget);
      }
      closeGoalForm();
      await loadGoals();
      showToast("Savings goal saved.");
    } finally {
      setSavingGoal(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!deleteGoalId) return;
    await deleteSavingsGoal(deleteGoalId);
    setDeleteGoalId(null);
    await loadGoals();
    showToast("Savings goal deleted.");
  };

  if (loading || !stats) {
    return (
      <Screen>
        <Text color="secondary">Loading…</Text>
      </Screen>
    );
  }

  const elapsedSeconds = stats.elapsed.totalSeconds;

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <Text variant="h1">Your Progress</Text>

        <View style={{ flexDirection: "row", gap: spacing.lg, alignItems: "center" }}>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <ProgressRing
              percent={Math.min(100, (stats.currentStreakDays / Math.max(1, stats.bestStreakDays)) * 100)}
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
                Total Smoke-Free Days
              </Text>
              <Text variant="h2">{stats.currentStreakDays} days</Text>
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

        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <Card style={{ flex: 1 }}>
            <Text variant="caption" color="secondary">
              Cigarettes Avoided
            </Text>
            <Text variant="h2">{stats.cigarettesAvoided.toLocaleString()}</Text>
          </Card>
          <Card style={{ flex: 1 }}>
            <Text variant="caption" color="secondary">
              Money Saved
            </Text>
            <Text variant="h2">{`$${stats.moneySaved.total.toFixed(2)}`}</Text>
          </Card>
        </View>

        <View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md }}>
            <Text variant="h2">Savings Goals</Text>
            <Button
              label={showAddGoal ? "Cancel" : "+ Add Goal"}
              variant={showAddGoal ? "secondary" : "primary"}
              fullWidth={false}
              onPress={showAddGoal ? closeGoalForm : openAddGoal}
              style={{ minWidth: 116 }}
            />
          </View>

          {showAddGoal && (
            <Card style={{ gap: spacing.md, marginBottom: spacing.md }}>
              <View style={{ gap: spacing.sm }}>
                <Text variant="bodyMedium" color="secondary">
                  What are you saving for?
                </Text>
                <TextInput
                  value={goalTitle}
                  onChangeText={setGoalTitle}
                  placeholder="e.g. New Phone"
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
                label="Target amount"
                value={goalTarget}
                onChange={setGoalTarget}
                suffix="$"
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
                Set a savings goal — like a new phone or a trip — and watch your smoke-free money get you
                there.
              </Text>
            </Card>
          ) : (
            <View style={{ gap: spacing.md }}>
              {goals.map((g) => (
                <SavingsGoalCard
                  key={g.id}
                  goal={g}
                  currentSaved={stats.moneySaved.total}
                  onDelete={() => setDeleteGoalId(g.id)}
                  onEdit={() => openEditGoal(g)}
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
            Recovery varies between individuals. This timeline is educational, not a medical diagnosis or guarantee.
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
          <Card>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md, justifyContent: "space-between" }}>
              {achievements.map((a) => (
                <AchievementBadge key={a.key} achievement={a} />
              ))}
            </View>
          </Card>
        </View>
      </View>
      <ConfirmDialog
        visible={!!deleteGoalId}
        title="Delete savings goal?"
        message="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onCancel={() => setDeleteGoalId(null)}
        onConfirm={handleDeleteGoal}
      />
    </Screen>
  );
}

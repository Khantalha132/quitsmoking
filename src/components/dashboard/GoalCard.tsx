import React from "react";
import { Pressable, View } from "react-native";
import { Check, Pause, Pencil, Play, Trash2 } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import {
  getGoalProgress,
  GOAL_TYPE_LABELS,
} from "../../services/database/goalsRepository";
import type { UserGoal } from "../../types/models";

interface GoalCardProps {
  goal: UserGoal;
  stats: {
    moneySavedTotal: number;
    currentStreakDays: number;
    cigarettesAvoided: number;
  };
  onEdit: () => void;
  onDelete: () => void;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
}

function formatCurrent(goal: UserGoal, current: number): string {
  switch (goal.type) {
    case "money_saved":
      return `$${current.toFixed(2)}`;
    case "smoke_free_days":
    case "quit_completely":
      return `${Math.floor(current)} day${Math.floor(current) === 1 ? "" : "s"}`;
    case "cigarettes_avoided":
    case "reduce_cigarettes":
      return `${Math.floor(current)} cigs`;
    default:
      return `${current}`;
  }
}

function formatTarget(goal: UserGoal): string {
  switch (goal.type) {
    case "money_saved":
      return `$${goal.targetValue.toFixed(2)}`;
    case "smoke_free_days":
    case "quit_completely":
      return `${goal.targetValue} days`;
    case "cigarettes_avoided":
    case "reduce_cigarettes":
      return `${goal.targetValue} cigs`;
    default:
      return `${goal.targetValue}`;
  }
}

export function GoalCard({
  goal,
  stats,
  onEdit,
  onDelete,
  onPause,
  onResume,
  onComplete,
}: GoalCardProps) {
  const { colors, radius, spacing } = useAppTheme();
  const progress = getGoalProgress(goal, stats);
  const isPaused = goal.status === "paused";
  const isDone = goal.status === "completed" || progress.isComplete;

  return (
    <Card
      style={{
        opacity: isPaused ? 0.75 : 1,
        borderWidth: isDone ? 1 : 0,
        borderColor: isDone ? colors.success : "transparent",
      }}
    >
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1, paddingRight: spacing.sm }}>
            <Text variant="caption" color="secondary">
              {GOAL_TYPE_LABELS[goal.type]}
              {isPaused ? " · Paused" : isDone ? " · Complete" : ""}
            </Text>
            <Text variant="bodyMedium">{goal.title}</Text>
            <Text variant="caption" color="secondary">
              {formatCurrent(goal, progress.current)} of {formatTarget(goal)}
              {!isDone ? ` · ${progress.remaining} left` : " 🎉"}
            </Text>
          </View>
        </View>

        <View
          style={{
            height: 8,
            borderRadius: radius.pill,
            backgroundColor: colors.surfaceAlt,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${progress.percent}%`,
              backgroundColor: isDone ? colors.success : colors.primary,
              borderRadius: radius.pill,
            }}
          />
        </View>

        <Text variant="caption" color="tertiary">
          {progress.percent}% complete
          {goal.targetDate
            ? ` · Target ${new Date(goal.targetDate).toLocaleDateString()}`
            : ""}
        </Text>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
          {!isDone && (
            <ActionBtn
              label="Edit"
              icon={<Pencil size={16} color={colors.primary} />}
              bg={colors.primaryMuted}
              onPress={onEdit}
            />
          )}
          {goal.status === "active" && !isDone && (
            <ActionBtn
              label="Pause"
              icon={<Pause size={16} color={colors.warning} />}
              bg={colors.surfaceAlt}
              onPress={onPause}
            />
          )}
          {isPaused && (
            <ActionBtn
              label="Resume"
              icon={<Play size={16} color={colors.primary} />}
              bg={colors.primaryMuted}
              onPress={onResume}
            />
          )}
          {!isDone && (
            <ActionBtn
              label="Complete"
              icon={<Check size={16} color={colors.success} />}
              bg={colors.primaryMuted}
              onPress={onComplete}
            />
          )}
          <ActionBtn
            label="Delete"
            icon={<Trash2 size={16} color={colors.danger} />}
            bg={colors.dangerMuted}
            onPress={onDelete}
          />
        </View>
      </View>
    </Card>
  );
}

function ActionBtn({
  label,
  icon,
  bg,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  bg: string;
  onPress: () => void;
}) {
  const { colors, radius, spacing } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: radius.sm,
        backgroundColor: bg,
      }}
    >
      {icon}
      <Text variant="caption" style={{ color: colors.textPrimary, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  );
}

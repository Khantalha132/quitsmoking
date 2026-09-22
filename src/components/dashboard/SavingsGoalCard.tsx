import React from "react";
import { Pressable, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import { getSavingsGoalProgress } from "../../utils/moneyCalculations";
import type { SavingsGoal } from "../../types/models";

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currentSaved: number;
  onDelete: () => void;
}

export function SavingsGoalCard({ goal, currentSaved, onDelete }: SavingsGoalCardProps) {
  const { colors, radius, spacing } = useAppTheme();
  const progress = getSavingsGoalProgress(currentSaved, goal.targetAmount);

  return (
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text variant="bodyMedium">{goal.title}</Text>
          <Text variant="caption" color="secondary">
            ${Math.min(currentSaved, goal.targetAmount).toFixed(2)} of ${goal.targetAmount.toFixed(2)}
            {progress.isComplete ? " — reached! 🎉" : ""}
          </Text>
        </View>
        <Pressable onPress={onDelete} accessibilityRole="button" accessibilityLabel="Delete goal" hitSlop={12} style={{ padding: 8, borderRadius: radius.sm, backgroundColor: colors.dangerMuted }}>
          <Trash2 size={18} color={colors.danger} />
        </Pressable>
      </View>
      <View
        style={{
          height: 8,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceAlt,
          marginTop: spacing.sm,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${progress.percent}%`,
            backgroundColor: progress.isComplete ? colors.success : colors.primary,
            borderRadius: radius.pill,
          }}
        />
      </View>
    </Card>
  );
}

import React from "react";
import { Pressable, View } from "react-native";
import { Pencil, Trash2 } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import { getSavingsGoalProgress } from "../../utils/moneyCalculations";
import type { SavingsGoal } from "../../types/models";

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currentSaved: number;
  onDelete: () => void;
  onEdit: () => void;
}

export function SavingsGoalCard({ goal, currentSaved, onDelete, onEdit }: SavingsGoalCardProps) {
  const { colors, radius, spacing } = useAppTheme();
  const progress = getSavingsGoalProgress(currentSaved, goal.targetAmount);

  return (
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: spacing.md }}>
          <Text variant="bodyMedium">{goal.title}</Text>
          <Text variant="caption" color="secondary">
            ${Math.min(currentSaved, goal.targetAmount).toFixed(2)} of ${goal.targetAmount.toFixed(2)}
            {progress.isComplete ? " — reached! 🎉" : ""}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            onPress={onEdit}
            accessibilityRole="button"
            accessibilityLabel="Edit goal"
            hitSlop={12}
            style={{ padding: 9, borderRadius: radius.sm, backgroundColor: colors.primaryMuted }}
          >
            <Pencil size={18} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete goal"
            hitSlop={12}
            style={{ padding: 9, borderRadius: radius.sm, backgroundColor: colors.dangerMuted }}
          >
            <Trash2 size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>
      <View style={{ height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, marginTop: spacing.sm, overflow: "hidden" }}>
        <View style={{ height: "100%", width: `${progress.percent}%`, backgroundColor: progress.isComplete ? colors.success : colors.primary, borderRadius: radius.pill }} />
      </View>
    </Card>
  );
}

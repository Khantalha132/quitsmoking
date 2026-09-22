import React from "react";
import { View } from "react-native";
import { Award } from "lucide-react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { ProgressRing } from "../charts/ProgressRing";
import { useAppTheme } from "../../theme/ThemeProvider";
import { getLevelForStreak, getNextLevel, getLevelProgress } from "../../constants/quitLevels";

export function LevelBadge({ bestStreakDays }: { bestStreakDays: number }) {
  const { colors, spacing } = useAppTheme();
  const level = getLevelForStreak(bestStreakDays);
  const next = getNextLevel(bestStreakDays);
  const progress = getLevelProgress(bestStreakDays);

  return (
    <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.lg }}>
      <ProgressRing percent={progress} size={72} strokeWidth={7} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Award size={16} color={colors.primary} />
          <Text variant="caption" color="secondary">
            Your Level
          </Text>
        </View>
        <Text variant="h3">{level.title}</Text>
        <Text variant="caption" color="tertiary">
          {next ? `${next.minStreakDays - bestStreakDays} more day${next.minStreakDays - bestStreakDays === 1 ? "" : "s"} to reach ${next.title}` : "You've reached the highest level 🎉"}
        </Text>
      </View>
    </Card>
  );
}

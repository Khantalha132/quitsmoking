import React from "react";
import { View } from "react-native";
import { Award, Lock } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import type { Achievement } from "../../types/models";

export function AchievementBadge({ achievement }: { achievement: Achievement }) {
  const { colors, radius, spacing } = useAppTheme();
  const unlocked = !!achievement.unlockedAt;

  return (
    <View
      style={{
        width: "31%",
        alignItems: "center",
        gap: spacing.xs,
        opacity: unlocked ? 1 : 0.5,
      }}
      accessibilityLabel={`${achievement.title}: ${unlocked ? "unlocked" : "locked"}`}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radius.lg,
          backgroundColor: unlocked ? colors.primaryMuted : colors.surfaceAlt,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {unlocked ? <Award color={colors.primary} size={26} /> : <Lock color={colors.textTertiary} size={22} />}
      </View>
      <Text variant="caption" style={{ textAlign: "center" }} numberOfLines={2}>
        {achievement.title}
      </Text>
    </View>
  );
}

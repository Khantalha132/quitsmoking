import React from "react";
import { View } from "react-native";
import { CheckCircle2, Circle, Clock } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";

interface MilestoneRowProps {
  title: string;
  description: string;
  state: "completed" | "in_progress" | "upcoming";
  isLast?: boolean;
}

export function MilestoneRow({ title, description, state, isLast }: MilestoneRowProps) {
  const { colors, spacing } = useAppTheme();

  const iconColor =
    state === "completed" ? colors.success : state === "in_progress" ? colors.primary : colors.textTertiary;

  const Icon = state === "completed" ? CheckCircle2 : state === "in_progress" ? Clock : Circle;

  return (
    <View style={{ flexDirection: "row", gap: spacing.md }}>
      <View style={{ alignItems: "center" }}>
        <Icon color={iconColor} size={22} />
        {!isLast && <View style={{ width: 2, flex: 1, backgroundColor: colors.border, marginTop: 4 }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: spacing.lg }}>
        <Text variant="h3" color={state === "upcoming" ? "tertiary" : "primary"}>
          {title}
        </Text>
        <Text variant="caption" color="secondary">
          {description}
        </Text>
      </View>
    </View>
  );
}

import React from "react";
import { Pressable } from "react-native";
import { Text } from "./Text";
import { useAppTheme } from "../../theme/ThemeProvider";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        backgroundColor: selected ? colors.primary : colors.surfaceAlt,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
      }}
    >
      <Text variant="bodyMedium" style={{ color: selected ? colors.onPrimary : colors.textPrimary }}>
        {label}
      </Text>
    </Pressable>
  );
}

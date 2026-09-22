import React from "react";
import { Pressable, View } from "react-native";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import { haptics } from "../../services/haptics";

interface IntensitySliderProps {
  value: number | null;
  onChange: (value: number) => void;
}

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function IntensitySlider({ value, onChange }: IntensitySliderProps) {
  const { colors, radius, spacing } = useAppTheme();

  const colorForLevel = (level: number) => {
    if (level <= 3) return colors.success;
    if (level <= 6) return colors.warning;
    return colors.danger;
  };

  return (
    <View style={{ gap: spacing.sm, width: "100%" }}>
      <Text variant="bodyMedium" color="secondary">
        How strong is this craving?
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
        {LEVELS.map((level) => {
          const selected = value === level;
          const levelColor = colorForLevel(level);
          return (
            <Pressable
              key={level}
              onPress={() => {
                haptics.selection();
                onChange(level);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Intensity ${level} out of 10`}
              accessibilityState={{ selected }}
              style={{
                width: 40,
                height: 40,
                borderRadius: radius.sm,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: selected ? levelColor : colors.surfaceAlt,
                borderWidth: selected ? 0 : 1,
                borderColor: colors.border,
              }}
            >
              <Text
                variant="bodyMedium"
                style={{ color: selected ? colors.onPrimary : colors.textPrimary }}
              >
                {level}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {value !== null && (
        <Text variant="caption" color="tertiary">
          {value <= 3 ? "Mild" : value <= 6 ? "Moderate" : "Intense"} — this will pass.
        </Text>
      )}
    </View>
  );
}

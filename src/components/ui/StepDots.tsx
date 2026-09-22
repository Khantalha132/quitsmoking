import React from "react";
import { View } from "react-native";
import { useAppTheme } from "../../theme/ThemeProvider";

export function StepDots({ total, current }: { total: number; current: number }) {
  const { colors, spacing } = useAppTheme();
  return (
    <View style={{ flexDirection: "row", gap: spacing.xs, justifyContent: "center" }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === current ? 22 : 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: i === current ? colors.primary : colors.border,
          }}
        />
      ))}
    </View>
  );
}

import React from "react";
import { View } from "react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import type { DurationParts } from "../../utils/dateCalculations";

export function SmokeFreeTimeCard({ elapsed }: { elapsed: DurationParts }) {
  const { colors, spacing } = useAppTheme();

  const segments = [
    { value: elapsed.days, label: elapsed.days === 1 ? "Day" : "Days" },
    { value: elapsed.hours, label: elapsed.hours === 1 ? "Hour" : "Hours" },
    { value: elapsed.minutes, label: elapsed.minutes === 1 ? "Minute" : "Minutes" },
  ];

  return (
    <Card
      style={{
        backgroundColor: colors.primary,
        shadowColor: "transparent",
      }}
    >
      <Text variant="bodyMedium" color="onPrimary" style={{ opacity: 0.85, marginBottom: spacing.md }}>
        Smoke-Free Time
      </Text>
      <View style={{ flexDirection: "row", gap: spacing.lg }}>
        {segments.map((seg) => (
          <View key={seg.label} accessibilityLabel={`${seg.value} ${seg.label}`}>
            <Text variant="statNumber" color="onPrimary">
              {seg.value}
            </Text>
            <Text variant="caption" color="onPrimary" style={{ opacity: 0.85 }}>
              {seg.label}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

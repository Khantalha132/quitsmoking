import React from "react";
import { View } from "react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";

interface StatCardProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  accentColor?: string;
  compact?: boolean;
}

export function StatCard({ label, value, icon, accentColor, compact }: StatCardProps) {
  const { colors, spacing } = useAppTheme();

  return (
    <Card style={{ flex: 1 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.xs }}>
        {icon}
        <Text variant="caption" color="secondary">
          {label}
        </Text>
      </View>
      <Text
        variant={compact ? "h2" : "statNumber"}
        style={{ color: accentColor ?? colors.textPrimary }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </Card>
  );
}

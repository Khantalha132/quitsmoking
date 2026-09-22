import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Text } from "./Text";
import { useAppTheme } from "../../theme/ThemeProvider";

export interface RangeTabOption<T extends string> {
  key: T;
  label: string;
}

interface RangeTabsProps<T extends string> {
  options: RangeTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function RangeTabs<T extends string>({ options, value, onChange }: RangeTabsProps<T>) {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        {options.map((opt) => {
          const active = opt.key === value;
          return (
            <Pressable
              key={opt.key}
              onPress={() => onChange(opt.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={{
                paddingVertical: spacing.sm,
                paddingHorizontal: spacing.md,
                borderRadius: radius.pill,
                backgroundColor: active ? colors.primary : colors.surfaceAlt,
              }}
            >
              <Text variant="bodyMedium" style={{ color: active ? colors.onPrimary : colors.textPrimary }}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

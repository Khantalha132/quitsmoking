import React from "react";
import { TextInput, View } from "react-native";
import { Text } from "./Text";
import { useAppTheme } from "../../theme/ThemeProvider";

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  placeholder?: string;
}

export function NumberField({ label, value, onChange, suffix, placeholder }: NumberFieldProps) {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Text variant="bodyMedium" color="secondary">
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <TextInput
          value={value === 0 ? "" : String(value)}
          onChangeText={(text) => {
            const cleaned = text.replace(/[^0-9.]/g, "");
            onChange(cleaned === "" ? 0 : Number(cleaned));
          }}
          keyboardType="decimal-pad"
          placeholder={placeholder ?? "0"}
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel={label}
          style={{
            flex: 1,
            paddingVertical: 14,
            fontSize: 17,
            fontWeight: "600",
            color: colors.textPrimary,
          }}
        />
        {suffix ? (
          <Text variant="body" color="tertiary">
            {suffix}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

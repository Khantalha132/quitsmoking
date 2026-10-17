import React, { useEffect, useState } from "react";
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
  // Keep the raw text locally. Round-tripping through Number() would strip a
  // trailing "." (typing "12." became "12"), making decimals like 12.50
  // impossible to enter.
  const [text, setText] = useState(value === 0 ? "" : String(value));

  useEffect(() => {
    // Sync when the parent changes the value to something the current text
    // doesn't represent (e.g. form reset), but don't clobber in-progress input.
    if (Number(text) !== value && !(text === "" && value === 0)) {
      setText(value === 0 ? "" : String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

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
          value={text}
          onChangeText={(raw) => {
            let cleaned = raw.replace(/[^0-9.]/g, "");
            // Allow only one decimal point.
            const firstDot = cleaned.indexOf(".");
            if (firstDot !== -1) {
              cleaned =
                cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
            }
            setText(cleaned);
            const num = cleaned === "" || cleaned === "." ? 0 : Number(cleaned);
            onChange(Number.isFinite(num) ? num : 0);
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

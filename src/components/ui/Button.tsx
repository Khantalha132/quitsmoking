import React from "react";
import { ActivityIndicator, Pressable, Text, ViewStyle } from "react-native";
import { useAppTheme } from "../../theme/ThemeProvider";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
}

/**
 * Theme-aware action button. Text and backgrounds always use design tokens
 * so labels stay readable in light and dark mode (Save / Cancel / Delete / etc.).
 */
export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  fullWidth = true,
  style,
  accessibilityHint,
}: ButtonProps) {
  const { colors, radius, spacing } = useAppTheme();

  let backgroundColor = colors.primary;
  let textColor = colors.onPrimary;
  let borderWidth = 0;
  let borderColor = "transparent";

  if (variant === "danger") {
    backgroundColor = colors.danger;
    textColor = colors.onPrimary;
  } else if (variant === "secondary") {
    backgroundColor = colors.surface;
    textColor = colors.textPrimary;
    borderWidth = 1.5;
    borderColor = colors.border;
  } else if (variant === "ghost") {
    backgroundColor = "transparent";
    textColor = colors.primary;
    borderWidth = 0;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!(disabled || loading) }}
      style={({ pressed }) => [
        {
          backgroundColor,
          paddingVertical: 16,
          paddingHorizontal: spacing.xl,
          borderRadius: radius.lg,
          alignItems: "center",
          justifyContent: "center",
          minHeight: 52,
          width: fullWidth ? "100%" : undefined,
          opacity: disabled ? 0.45 : pressed ? 0.88 : 1,
          borderWidth,
          borderColor,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          style={{
            color: textColor,
            fontSize: 16,
            fontWeight: "700",
            letterSpacing: 0.2,
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

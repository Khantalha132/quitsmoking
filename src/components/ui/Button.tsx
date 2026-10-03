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
 * Primary / danger always use solid fill + white label for maximum contrast
 * in light and dark mode (fixes invisible "Log in" on dark screens).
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
  let textColor = "#FFFFFF";
  let borderWidth = 0;
  let borderColor = "transparent";

  if (variant === "danger") {
    backgroundColor = colors.danger;
    textColor = "#FFFFFF";
  } else if (variant === "secondary") {
    backgroundColor = colors.surface;
    textColor = colors.textPrimary;
    borderWidth = 2;
    borderColor = colors.primary;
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
          minHeight: 54,
          width: fullWidth ? "100%" : undefined,
          opacity: disabled ? 0.55 : pressed ? 0.9 : 1,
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
            fontSize: 17,
            fontWeight: "700",
            letterSpacing: 0.3,
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

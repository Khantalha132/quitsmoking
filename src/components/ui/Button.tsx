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
  const { colors, radius, spacing, resolvedScheme } = useAppTheme();

  // Fixed high-contrast colors so labels never disappear in dark mode
  const styles =
    variant === "danger"
      ? { bg: colors.danger, text: "#FFFFFF", border: "transparent", bw: 0 }
      : variant === "secondary"
        ? {
            bg: resolvedScheme === "dark" ? "#FFFFFF" : colors.surface,
            text: resolvedScheme === "dark" ? "#7657E8" : colors.textPrimary,
            border: resolvedScheme === "dark" ? "#FFFFFF" : colors.primary,
            bw: 0,
          }
        : variant === "ghost"
          ? { bg: "transparent", text: colors.primary, border: "transparent", bw: 0 }
          : {
              // primary — theme token so light/dark stay consistent
              bg: colors.primary,
              text: colors.onPrimary,
              border: "transparent",
              bw: 0,
            };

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
          backgroundColor: styles.bg,
          paddingVertical: 16,
          paddingHorizontal: spacing.xl,
          borderRadius: radius.lg,
          alignItems: "center",
          justifyContent: "center",
          minHeight: 54,
          width: fullWidth ? "100%" : undefined,
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1,
          borderWidth: styles.bw,
          borderColor: styles.border,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={styles.text} />
      ) : (
        <Text
          style={{
            color: styles.text,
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

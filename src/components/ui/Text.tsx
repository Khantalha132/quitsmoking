import React from "react";
import { Text as RNText, TextProps } from "react-native";
import { useAppTheme } from "../../theme/ThemeProvider";

interface AppTextProps extends TextProps {
  variant?: "display" | "h1" | "h2" | "h3" | "body" | "bodyMedium" | "caption" | "statNumber";
  color?: "primary" | "secondary" | "tertiary" | "onPrimary" | "danger" | "success";
}

export function Text({ variant = "body", color = "primary", style, ...rest }: AppTextProps) {
  const { colors, typography } = useAppTheme();

  const colorMap: Record<NonNullable<AppTextProps["color"]>, string> = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    tertiary: colors.textTertiary,
    onPrimary: colors.onPrimary,
    danger: colors.danger,
    success: colors.success,
  };

  return (
    <RNText
      style={[typography[variant], { color: colorMap[color] }, style]}
      allowFontScaling
      {...rest}
    />
  );
}

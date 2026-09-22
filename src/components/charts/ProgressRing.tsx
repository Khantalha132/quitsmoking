import React from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "../ui/Text";

interface ProgressRingProps {
  percent: number; // 0-100
  size?: number;
  strokeWidth?: number;
  label?: string;
  centerText?: string;
  color?: string;
}

export function ProgressRing({
  percent,
  size = 120,
  strokeWidth = 10,
  label,
  centerText,
  color,
}: ProgressRingProps) {
  const { colors } = useAppTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color ?? colors.primary}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ position: "absolute", alignItems: "center" }}>
        <Text variant="h2" accessibilityElementsHidden>
          {centerText ?? `${Math.round(clamped)}%`}
        </Text>
        {label ? (
          <Text variant="caption" color="secondary" accessibilityElementsHidden>
            {label}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

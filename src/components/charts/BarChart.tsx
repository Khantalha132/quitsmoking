import React from "react";
import { View } from "react-native";
import Svg, { Rect, Text as SvgText } from "react-native-svg";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "../ui/Text";

interface BarChartProps {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  title?: string;
  valueFormatter?: (value: number) => string;
}

export function BarChart({ data, height = 160, color, title, valueFormatter }: BarChartProps) {
  const { colors, spacing } = useAppTheme();
  const maxValue = Math.max(1, ...data.map((d) => d.value));
  const barWidth = 28;
  const gap = 14;
  const chartWidth = data.length * (barWidth + gap) + gap;

  return (
    <View>
      {title ? (
        <Text variant="h3" style={{ marginBottom: spacing.sm }}>
          {title}
        </Text>
      ) : null}
      <Svg width={chartWidth} height={height + 24}>
        {data.map((d, i) => {
          const barHeight = (d.value / maxValue) * height;
          const x = gap + i * (barWidth + gap);
          const y = height - barHeight;
          return (
            <React.Fragment key={d.label}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(2, barHeight)}
                rx={6}
                fill={color ?? colors.primary}
              />
              <SvgText
                x={x + barWidth / 2}
                y={height + 16}
                fontSize={11}
                fill={colors.textSecondary}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

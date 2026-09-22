import React from "react";
import { View } from "react-native";
import { Card } from "../ui/Card";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import { TRIGGER_LABELS } from "../../constants/content";
import { formatHourLabel } from "../../utils/insightsCalculations";
import type { TriggerCount, MoodCorrelation } from "../../utils/insightsCalculations";

const MOOD_EMOJI: Record<string, string> = {
  great: "😄",
  good: "🙂",
  neutral: "😐",
  bad: "🙁",
  terrible: "😣",
};

interface TriggerInsightsCardProps {
  topTriggers: TriggerCount[];
  peakHour: number | null;
  moodCorrelation: MoodCorrelation;
  totalDataPoints: number;
}

export function TriggerInsightsCard({
  topTriggers,
  peakHour,
  moodCorrelation,
  totalDataPoints,
}: TriggerInsightsCardProps) {
  const { colors, spacing } = useAppTheme();

  if (totalDataPoints === 0) {
    return (
      <Card>
        <Text variant="h3" style={{ marginBottom: spacing.xs }}>
          Trigger Insights
        </Text>
        <Text variant="body" color="secondary">
          Log a few cravings and we'll start showing you patterns — your most common triggers, peak
          craving times, and how your mood connects to them.
        </Text>
      </Card>
    );
  }

  const moodEntries = Object.entries(moodCorrelation) as [string, { count: number; averageIntensity: number }][];

  return (
    <Card style={{ gap: spacing.lg }}>
      <Text variant="h3">Trigger Insights</Text>

      {topTriggers.length > 0 && (
        <View style={{ gap: spacing.sm }}>
          <Text variant="caption" color="secondary">
            Your most common triggers
          </Text>
          {topTriggers.map((t, i) => (
            <View
              key={t.trigger}
              style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
            >
              <Text variant="bodyMedium">
                {i + 1}. {TRIGGER_LABELS[t.trigger]}
              </Text>
              <Text variant="caption" color="tertiary">
                {t.count} {t.count === 1 ? "time" : "times"}
              </Text>
            </View>
          ))}
        </View>
      )}

      {peakHour !== null && (
        <View style={{ gap: spacing.xs }}>
          <Text variant="caption" color="secondary">
            Peak craving time
          </Text>
          <Text variant="bodyMedium">Around {formatHourLabel(peakHour)}</Text>
        </View>
      )}

      {moodEntries.length > 0 && (
        <View style={{ gap: spacing.sm }}>
          <Text variant="caption" color="secondary">
            Mood connection
          </Text>
          {moodEntries.map(([mood, data]) => (
            <View key={mood} style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text variant="bodyMedium">
                {MOOD_EMOJI[mood] ?? ""} {mood.charAt(0).toUpperCase() + mood.slice(1)}
              </Text>
              <Text variant="caption" color="tertiary">
                avg. intensity {data.averageIntensity}/10
              </Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

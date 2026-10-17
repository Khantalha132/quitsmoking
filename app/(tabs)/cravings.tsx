import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Card } from "../../src/components/ui/Card";
import { Button } from "../../src/components/ui/Button";
import { RangeTabs } from "../../src/components/ui/RangeTabs";
import { BarChart } from "../../src/components/charts/BarChart";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { getRangeStats, RangeStats, StatsRangeKey } from "../../src/services/statsService";
import { getCravingLogs } from "../../src/services/database/cravingLogRepository";
import { getRelapseHistory } from "../../src/services/database/relapseRepository";
import { TriggerInsightsCard } from "../../src/components/dashboard/TriggerInsightsCard";
import {
  getMostCommonTriggers,
  getPeakCravingHour,
  getMoodCorrelation,
} from "../../src/utils/insightsCalculations";
import type { CravingLog } from "../../src/types/models";

const RANGE_OPTIONS: { key: StatsRangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
  { key: "all", label: "All Time" },
];

export default function CravingsScreen() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [range, setRange] = useState<StatsRangeKey>("week");
  const [stats, setStats] = useState<RangeStats | null>(null);
  const [recent, setRecent] = useState<CravingLog[]>([]);
  const [allCravingLogs, setAllCravingLogs] = useState<CravingLog[]>([]);
  const [relapseTriggers, setRelapseTriggers] = useState<(CravingLog["trigger"])[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [rangeStats, logs, relapses] = await Promise.all([
        getRangeStats(user.id, range),
        getCravingLogs(user.id),
        getRelapseHistory(user.id),
      ]);
      setStats(rangeStats);
      setRecent(logs.slice(0, 10));
      setAllCravingLogs(logs);
      setRelapseTriggers(relapses.map((r) => r.trigger));
    })();
  }, [user, range]);

  const last7DaysChart = React.useMemo(() => {
    const buckets: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const label = day.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
      const count = allCravingLogs.filter((c) => {
        const d = new Date(c.timestamp);
        return d.toDateString() === day.toDateString();
      }).length;
      buckets.push({ label, value: count });
    }
    return buckets;
  }, [allCravingLogs]);

  // Combines craving-log triggers with relapse triggers per the
  // Product Feature Expansion Plan §9: relapse data should sharpen
  // trigger insights, not be excluded from them.
  const insights = React.useMemo(() => {
    const allTriggers = [...allCravingLogs.map((c) => c.trigger), ...relapseTriggers];
    const topTriggers = getMostCommonTriggers(allTriggers, 3);
    const peakHour = getPeakCravingHour(allCravingLogs.map((c) => c.timestamp));
    const moodCorrelation = getMoodCorrelation(
      allCravingLogs.map((c) => ({ mood: c.mood, intensity: c.intensity }))
    );
    return { topTriggers, peakHour, moodCorrelation, totalDataPoints: allTriggers.length };
  }, [allCravingLogs, relapseTriggers]);

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text variant="h1">Cravings</Text>
        </View>

        <Button label="I'm Having a Craving" variant="danger" onPress={() => router.push("/craving")} />

        <RangeTabs options={RANGE_OPTIONS} value={range} onChange={setRange} />

        {stats && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
            <Card style={{ flexBasis: "47%" }}>
              <Text variant="caption" color="secondary">
                Cravings
              </Text>
              <Text variant="h2">{stats.cravings}</Text>
            </Card>
            <Card style={{ flexBasis: "47%" }}>
              <Text variant="caption" color="secondary">
                Cigarettes Smoked
              </Text>
              <Text variant="h2">{stats.cigarettesSmoked}</Text>
            </Card>
            <Card style={{ flexBasis: "47%" }}>
              <Text variant="caption" color="secondary">
                Relapses
              </Text>
              <Text variant="h2">{stats.relapses}</Text>
            </Card>
            <Card style={{ flexBasis: "47%" }}>
              <Text variant="caption" color="secondary">
                Smoke-Free Days
              </Text>
              <Text variant="h2">{stats.smokeFreeDays}</Text>
            </Card>
          </View>
        )}

        <Card>
          <BarChart title="Cravings — Last 7 Days" data={last7DaysChart} color={colors.danger} />
        </Card>

        <TriggerInsightsCard
          topTriggers={insights.topTriggers}
          peakHour={insights.peakHour}
          moodCorrelation={insights.moodCorrelation}
          totalDataPoints={insights.totalDataPoints}
        />

        <View>
          <Text variant="h2" style={{ marginBottom: spacing.sm }}>
            Recent Cravings
          </Text>
          {recent.length === 0 ? (
            <Card>
              <Text variant="body" color="secondary">
                No cravings logged yet. When a craving hits, tap "I'm Having a Craving" above for support.
              </Text>
            </Card>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {recent.map((c) => (
                <Card key={c.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View>
                    <Text variant="bodyMedium">
                      {c.outcome === "resisted" ? "Resisted 💪" : c.outcome === "smoked" ? "Smoked" : "Unresolved"}
                    </Text>
                    <Text variant="caption" color="secondary">
                      {new Date(c.timestamp).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </View>
      </View>
    </Screen>
  );
}

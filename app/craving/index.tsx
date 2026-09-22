import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { CheckCircle2, X } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { Chip } from "../../src/components/ui/Chip";
import { Countdown } from "../../src/components/craving/Countdown";
import { BreathingExercise } from "../../src/components/craving/BreathingExercise";
import { TechniqueGrid } from "../../src/components/craving/TechniqueGrid";
import { IntensitySlider } from "../../src/components/craving/IntensitySlider";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useDashboardStats } from "../../src/hooks/useDashboardStats";
import { getDashboardStats } from "../../src/services/statsService";
import { addCravingLog } from "../../src/services/database/cravingLogRepository";
import { getSmokingProfile } from "../../src/services/database/smokingProfileRepository";
import { haptics } from "../../src/services/haptics";
import { CRAVING_INTRO_MESSAGE, MOTIVATION_REASON_LABELS, TRIGGER_LABELS } from "../../src/constants/content";
import type { Mood, MotivationReason, SmokingProfile, Trigger } from "../../src/types/models";

const TRIGGER_OPTIONS = Object.entries(TRIGGER_LABELS) as [Trigger, string][];
const MOODS: { key: Mood; emoji: string }[] = [
  { key: "great", emoji: "😄" },
  { key: "good", emoji: "🙂" },
  { key: "neutral", emoji: "😐" },
  { key: "bad", emoji: "🙁" },
  { key: "terrible", emoji: "😣" },
];

export default function CravingScreen() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { stats, refresh } = useDashboardStats(user?.id);
  const [profile, setProfile] = useState<SmokingProfile | null>(null);
  const [technique, setTechnique] = useState<string | null>(null);
  const [showBreathing, setShowBreathing] = useState(false);
  const [intensity, setIntensity] = useState<number | null>(null);
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState<"active" | "completed">("active");
  const [statsAtCompletion, setStatsAtCompletion] = useState<{ cigarettesAvoided: number; moneySaved: number } | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const p = await getSmokingProfile(user.id);
      setProfile(p);
      // Default to the user's most commonly-declared primary trigger, if any — one less tap in a hard moment.
      if (p && p.primaryTriggers.length > 0) {
        setTrigger(p.primaryTriggers[0]);
      }
    })();
  }, [user]);

  const logAndClose = async (outcome: "resisted" | "smoked") => {
    if (!user) {
      router.back();
      return;
    }
    haptics[outcome === "resisted" ? "success" : "warning"]();
    setSubmitting(true);
    try {
      await addCravingLog(user.id, {
        timestamp: new Date().toISOString(),
        intensity: (intensity ?? 5) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10,
        outcome,
        techniqueUsed: technique,
        trigger,
        mood,
      });
      if (outcome === "smoked") {
        router.replace("/log/relapse");
        return;
      }
      // Show a completion summary before dismissing — cigarettes
      // avoided / money saved so far, per the Craving Mode completion
      // message requirement. Fetched directly rather than via the
      // dashboard hook, since that hook's `stats` is a stale render
      // closure at this point and its refresh() doesn't return a value.
      if (user) {
        const fresh = await getDashboardStats(user.id);
        if (fresh.hasActivePlan) {
          setStatsAtCompletion({
            cigarettesAvoided: fresh.cigarettesAvoided,
            moneySaved: fresh.moneySaved.total,
          });
        }
      }
      refresh();
      setPhase("completed");
    } finally {
      setSubmitting(false);
    }
  };

  const reasonLabels = (profile?.motivations ?? [])
    .map((m: MotivationReason) => MOTIVATION_REASON_LABELS[m])
    .slice(0, 3);

  if (phase === "completed") {
    return (
      <Screen edges={["top", "bottom"]} style={{ backgroundColor: colors.surface }}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xl }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: colors.primaryMuted,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle2 color={colors.primary} size={48} />
          </View>
          <Text variant="h1" style={{ textAlign: "center" }}>
            You got through it.
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
            That craving passed — and your progress kept going the whole time.
          </Text>

          {statsAtCompletion && (
            <View style={{ flexDirection: "row", gap: spacing.lg }}>
              <Card style={{ alignItems: "center", minWidth: 130 }}>
                <Text variant="caption" color="secondary">
                  Cigarettes Avoided
                </Text>
                <Text variant="h2">{statsAtCompletion.cigarettesAvoided.toLocaleString()}</Text>
              </Card>
              <Card style={{ alignItems: "center", minWidth: 130 }}>
                <Text variant="caption" color="secondary">
                  Money Saved
                </Text>
                <Text variant="h2">${statsAtCompletion.moneySaved.toFixed(2)}</Text>
              </Card>
            </View>
          )}

          <Button label="Done" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]} style={{ backgroundColor: colors.surface }}>
      <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={{ padding: spacing.sm }}
        >
          <X color={colors.textSecondary} size={24} />
        </Pressable>
      </View>

      <View style={{ gap: spacing.xl, alignItems: "center", marginTop: spacing.md }}>
        <Text variant="h1" style={{ textAlign: "center" }}>
          {CRAVING_INTRO_MESSAGE}
        </Text>

        {reasonLabels.length > 0 && (
          <Card style={{ backgroundColor: colors.primaryMuted, width: "100%" }}>
            <Text variant="caption" color="secondary" style={{ marginBottom: spacing.xs }}>
              Remember why you started
            </Text>
            <Text variant="bodyMedium">{reasonLabels.join(" · ")}</Text>
          </Card>
        )}

        <IntensitySlider value={intensity} onChange={setIntensity} />

        <View style={{ width: "100%", gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            What triggered this?
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {TRIGGER_OPTIONS.map(([key, label]) => (
              <Chip key={key} label={label} selected={trigger === key} onPress={() => setTrigger(key)} />
            ))}
          </View>
        </View>

        <View style={{ width: "100%", gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            How are you feeling right now?
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            {MOODS.map((m) => (
              <Chip
                key={m.key}
                label={m.emoji}
                selected={mood === m.key}
                onPress={() => setMood(mood === m.key ? null : m.key)}
              />
            ))}
          </View>
        </View>

        {showBreathing ? (
          <BreathingExercise />
        ) : (
          <>
            <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
              Wait 5 minutes. Most cravings peak and pass on their own.
            </Text>
            <Countdown seconds={300} />
          </>
        )}

        <View style={{ width: "100%", gap: spacing.md }}>
          <Button
            label={showBreathing ? "Hide Breathing Exercise" : "Start Breathing Exercise"}
            variant="secondary"
            onPress={() => setShowBreathing((v) => !v)}
          />

          <Text variant="bodyMedium" color="secondary">
            Or try one of these:
          </Text>
          <TechniqueGrid selected={technique} onSelect={setTechnique} />
        </View>

        <View style={{ width: "100%", gap: spacing.md, marginTop: spacing.lg }}>
          <Button
            label="Craving Passed"
            onPress={() => logAndClose("resisted")}
            loading={submitting}
          />
          <Button
            label="I Smoked"
            variant="ghost"
            onPress={() => logAndClose("smoked")}
            disabled={submitting}
          />
        </View>
      </View>
    </Screen>
  );
}

import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Chip } from "../../src/components/ui/Chip";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { recordRelapse, startFresh } from "../../src/services/database/relapseRepository";
import { RELAPSE_SUPPORT_MESSAGE, RELAPSE_TRIGGER_LABELS } from "../../src/constants/content";
import type { Trigger } from "../../src/types/models";

const TRIGGERS: Trigger[] = [
  "stress",
  "socializing",
  "alcohol",
  "coffee",
  "work",
  "anxiety",
  "habit",
  "other",
];

export default function RelapseScreen() {
  const { spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleStartFresh = async () => {
    if (!user || !trigger) return;
    setSubmitting(true);
    try {
      await recordRelapse(user.id, trigger, null);
      await startFresh(user.id);
      router.replace("/(tabs)/home");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">{RELAPSE_SUPPORT_MESSAGE}</Text>
          <Text variant="body" color="secondary">
            What triggered it? Understanding your patterns helps you plan for next time.
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {TRIGGERS.map((t) => (
            <Chip
              key={t}
              label={RELAPSE_TRIGGER_LABELS[t]}
              selected={trigger === t}
              onPress={() => setTrigger(t)}
            />
          ))}
        </View>

        <Text variant="caption" color="tertiary">
          Your total cigarettes avoided, smoke-free time, and best streak are all preserved — only your current streak resets.
        </Text>

        <Button
          label="Start Fresh"
          onPress={handleStartFresh}
          disabled={!trigger}
          loading={submitting}
        />
      </View>
    </Screen>
  );
}

import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Chip } from "../../src/components/ui/Chip";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { addCigaretteLog } from "../../src/services/database/cigaretteLogRepository";
import { TRIGGER_LABELS } from "../../src/constants/content";
import type { Mood, Trigger } from "../../src/types/models";

const TRIGGERS = Object.keys(TRIGGER_LABELS) as Trigger[];
const MOODS: { key: Mood; emoji: string }[] = [
  { key: "great", emoji: "😄" },
  { key: "good", emoji: "🙂" },
  { key: "neutral", emoji: "😐" },
  { key: "bad", emoji: "🙁" },
  { key: "terrible", emoji: "😣" },
];

export default function CigaretteLogScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [trigger, setTrigger] = useState<Trigger>("habit");
  const [mood, setMood] = useState<Mood | null>(null);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      await addCigaretteLog(user.id, {
        timestamp: new Date().toISOString(),
        trigger,
        location: location || null,
        mood,
        notes: notes || null,
        isRelapse: false,
      });
      router.back();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <Text variant="h1">Log a Cigarette</Text>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Trigger
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {TRIGGERS.map((t) => (
              <Chip key={t} label={TRIGGER_LABELS[t]} selected={trigger === t} onPress={() => setTrigger(t)} />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Mood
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

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Location (optional)
          </Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="e.g. Home, Work, Car"
            placeholderTextColor={colors.textTertiary}
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: 14,
              color: colors.textPrimary,
            }}
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Notes (optional)
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Anything you want to remember about this moment"
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: 14,
              color: colors.textPrimary,
              minHeight: 88,
              textAlignVertical: "top",
            }}
          />
        </View>

        <Button label="Save" onPress={handleSave} loading={submitting} />
      </View>
    </Screen>
  );
}

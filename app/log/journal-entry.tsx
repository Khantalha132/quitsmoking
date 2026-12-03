import React, { useEffect, useState } from "react";
import { TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { ConfirmDialog } from "../../src/components/ui/ConfirmDialog";
import { Chip } from "../../src/components/ui/Chip";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useToast } from "../../src/components/ui/Toast";
import { deleteJournalEntry } from "../../src/services/database/journalRepository";
import {
  createJournalEntry,
  getJournalEntries,
  updateJournalEntry,
} from "../../src/services/database/journalRepository";
import type { Mood } from "../../src/types/models";
import { showInterstitial } from "../../src/services/ads/adMobService";

const MOODS: { key: Mood; emoji: string }[] = [
  { key: "great", emoji: "😄" },
  { key: "good", emoji: "🙂" },
  { key: "neutral", emoji: "😐" },
  { key: "bad", emoji: "🙁" },
  { key: "terrible", emoji: "😣" },
];

const QUICK_TAGS = ["Craving", "Relapse", "Win", "Reflection", "Trigger", "Gratitude"];

export default function JournalEntryScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { showToast } = useToast();
  const { id, text } = useLocalSearchParams<{ id?: string; text?: string }>();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState(typeof text === "string" ? text : "");
  const [mood, setMood] = useState<Mood | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loaded, setLoaded] = useState(!id);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!id || !user) return;
    (async () => {
      const entries = await getJournalEntries(user.id);
      const existing = entries.find((e) => e.id === id);
      if (existing) {
        setTitle(existing.title);
        setBody(existing.body);
        setMood(existing.mood);
        setTags(existing.tags);
      }
      setLoaded(true);
    })();
  }, [id, user]);

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSave = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      if (id) {
        await updateJournalEntry(id, { title: title.trim() || "Untitled", body, mood, tags });
      } else {
        await createJournalEntry(user.id, { title: title.trim() || "Untitled", body, mood, tags });
      }
      showToast(id ? "Journal entry updated." : "Journal entry saved.");
      // Light monetization: interstitial after a natural completion moment.
      // Never shown to Premium users or during craving help flows.
      if (!user.isPremium) {
        showInterstitial().catch(() => {});
      }
      router.back();
    } finally {
      setSubmitting(false);
    }
  };

  if (!loaded) {
    return (
      <Screen>
        <Text color="secondary">Loading…</Text>
      </Screen>
    );
  }

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label={id ? "Save Changes" : "Save Entry"}
            onPress={handleSave}
            loading={submitting}
            disabled={!body.trim()}
          />
          {id ? (
            <Button label="Delete Entry" variant="danger" onPress={() => setShowDeleteConfirm(true)} />
          ) : null}
          <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
        </View>
      }
    >
      <View style={{ gap: spacing.lg }}>
        <Text variant="h1">{id ? "Edit Entry" : "New Entry"}</Text>

        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={colors.textTertiary}
          style={{
            fontSize: 20,
            fontWeight: "700",
            color: colors.textPrimary,
            paddingVertical: spacing.sm,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        />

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

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Tags (optional)
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {QUICK_TAGS.map((tag) => (
              <Chip key={tag} label={tag} selected={tags.includes(tag)} onPress={() => toggleTag(tag)} />
            ))}
          </View>
        </View>

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="How do you feel? Why do you want to quit? What challenged you today?"
          placeholderTextColor={colors.textTertiary}
          multiline
          textAlignVertical="top"
          style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            padding: spacing.md,
            minHeight: 180,
            fontSize: 15,
            color: colors.textPrimary,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        />

        <ConfirmDialog
          visible={showDeleteConfirm}
          title="Delete journal entry?"
          message="This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          destructive
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={async () => {
            if (!id) return;
            await deleteJournalEntry(id);
            setShowDeleteConfirm(false);
            showToast("Journal entry deleted.");
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}

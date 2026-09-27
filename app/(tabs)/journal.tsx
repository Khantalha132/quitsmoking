import React, { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, TextInput, View } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Plus, Search, Trash2 } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Card } from "../../src/components/ui/Card";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { useToast } from "../../src/components/ui/Toast";
import {
  deleteJournalEntry,
  getJournalEntries,
  searchJournalEntries,
} from "../../src/services/database/journalRepository";
import type { JournalEntry } from "../../src/types/models";
import { BannerAdSlot } from "../../src/components/ads/BannerAd";

export default function JournalScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const { showToast } = useToast();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const list = query.trim() ? await searchJournalEntries(user.id, query.trim()) : await getJournalEntries(user.id);
    setEntries(list);
  }, [user, query]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleDelete = (entry: JournalEntry) => {
    Alert.alert("Delete entry?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteJournalEntry(entry.id);
          showToast("Journal entry deleted.");
          load();
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={{ gap: spacing.lg }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text variant="h1">Journal</Text>
          <Pressable
            onPress={() => router.push("/log/journal-entry")}
            accessibilityRole="button"
            accessibilityLabel="New journal entry"
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Plus color={colors.onPrimary} size={22} />
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
          }}
        >
          <Search size={18} color={colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search entries"
            placeholderTextColor={colors.textTertiary}
            accessibilityLabel="Search journal entries"
            style={{ flex: 1, paddingVertical: 12, color: colors.textPrimary }}
          />
        </View>

        <BannerAdSlot />

        {entries.length === 0 ? (
          <Card>
            <Text variant="body" color="secondary">
              No journal entries yet. Tap + to write about how you're feeling, today's challenges, or a win worth remembering.
            </Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.md }}>
            {entries.map((entry) => (
              <Pressable
                key={entry.id}
                onPress={() => router.push({ pathname: "/log/journal-entry", params: { id: entry.id } })}
              >
                <Card>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="h3">{entry.title || "Untitled"}</Text>
                      <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
                        {new Date(entry.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                      <Text variant="body" color="secondary" numberOfLines={2} style={{ marginTop: spacing.xs }}>
                        {entry.body}
                      </Text>
                      {entry.tags.length > 0 && (
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: spacing.xs }}>
                          {entry.tags.map((tag) => (
                            <View
                              key={tag}
                              style={{
                                paddingHorizontal: 8,
                                paddingVertical: 3,
                                borderRadius: radius.pill,
                                backgroundColor: colors.primaryMuted,
                              }}
                            >
                              <Text variant="caption" color="primary">
                                {tag}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        handleDelete(entry);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Delete entry"
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: radius.md,
                        backgroundColor: colors.dangerMuted,
                        alignSelf: "flex-start",
                      }}
                    >
                      <Trash2 size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

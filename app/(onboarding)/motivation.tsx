import React from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Chip } from "../../src/components/ui/Chip";
import { OnboardingHeader } from "../../src/components/ui/OnboardingHeader";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";
import { MOTIVATION_LABELS } from "../../src/constants/content";
import type { MotivationReason } from "../../src/types/models";

const REASONS = Object.entries(MOTIVATION_LABELS) as [MotivationReason, string][];

export default function MotivationScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { data, update } = useOnboardingData();

  const canNext = data.motivations.length > 0;

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label="Next"
            onPress={() => router.push("/(onboarding)/quit-date")}
            disabled={!canNext}
          />
          <Button
            label="Back"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <View style={{ gap: spacing.xl }}>
        <OnboardingHeader
          stepIndex={1}
          title="Why are you quitting?"
          subtitle="Your reasons stay visible when cravings hit."
          onBack={() => router.back()}
        />

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {REASONS.map(([key, label]) => (
            <Chip
              key={key}
              label={label}
              selected={data.motivations.includes(key)}
              onPress={() => {
                const has = data.motivations.includes(key);
                update({
                  motivations: has
                    ? data.motivations.filter((m) => m !== key)
                    : [...data.motivations, key],
                });
              }}
            />
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium">Daily intention (optional)</Text>
          <TextInput
            value={data.dailyMotivationGoal ?? ""}
            onChangeText={(v) => update({ dailyMotivationGoal: v })}
            placeholder="e.g. Stay smoke-free for my kids today"
            placeholderTextColor={colors.textTertiary}
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: 14,
              fontSize: 16,
              color: colors.textPrimary,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />
        </View>
      </View>
    </Screen>
  );
}

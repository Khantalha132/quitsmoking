import React from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Chip } from "../../src/components/ui/Chip";
import { StepDots } from "../../src/components/ui/StepDots";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";
import { MOTIVATION_REASON_LABELS } from "../../src/constants/content";
import type { MotivationReason } from "../../src/types/models";

const OPTIONS = Object.entries(MOTIVATION_REASON_LABELS) as [MotivationReason, string][];

export default function MotivationScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { data, update } = useOnboardingData();

  const toggle = (key: MotivationReason) => {
    const has = data.motivations.includes(key);
    update({
      motivations: has
        ? data.motivations.filter((m) => m !== key)
        : [...data.motivations, key],
    });
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <StepDots total={5} current={2} />
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">Why do you want to quit?</Text>
          <Text variant="body" color="secondary">
            Select everything that applies — your reasons will show up when you need a reminder most.
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {OPTIONS.map(([key, label]) => (
            <Chip
              key={key}
              label={label}
              selected={data.motivations.includes(key)}
              onPress={() => toggle(key)}
            />
          ))}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            Set a daily motivation goal (optional)
          </Text>
          <TextInput
            value={data.dailyMotivationGoal}
            onChangeText={(v) => update({ dailyMotivationGoal: v })}
            placeholder="e.g. Stay smoke-free for my kids"
            placeholderTextColor={colors.textTertiary}
            maxLength={120}
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: 14,
              fontSize: 15,
              color: colors.textPrimary,
            }}
          />
        </View>

        <Button
          label="Continue"
          onPress={() => router.push("/(onboarding)/quit-date")}
          disabled={data.motivations.length === 0}
        />
      </View>
    </Screen>
  );
}

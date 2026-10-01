import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { NumberField } from "../../src/components/ui/NumberField";
import { Chip } from "../../src/components/ui/Chip";
import { OnboardingHeader } from "../../src/components/ui/OnboardingHeader";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";
import { TRIGGER_LABELS } from "../../src/constants/content";
import type { QuitMethod, Trigger } from "../../src/types/models";

const QUIT_METHODS: { key: QuitMethod; label: string }[] = [
  { key: "immediate", label: "Quit immediately" },
  { key: "gradual", label: "Gradual reduction" },
  { key: "unsure", label: "Not sure" },
];

const TRIGGER_OPTIONS = Object.entries(TRIGGER_LABELS) as [Trigger, string][];

export default function SmokingInfoScreen() {
  const { spacing } = useAppTheme();
  const { data, update } = useOnboardingData();

  const canNext =
    data.cigarettesPerDay > 0 && data.packCost > 0 && data.cigarettesPerPack > 0;

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label="Next"
            onPress={() => router.push("/(onboarding)/motivation")}
            disabled={!canNext}
          />
          <Button
            label="Back"
            variant="secondary"
            onPress={() => router.replace("/(onboarding)/welcome")}
          />
        </View>
      }
    >
      <View style={{ gap: spacing.xl }}>
        <OnboardingHeader
          stepIndex={0}
          title="Your smoking habits"
          subtitle="We use this to calculate savings and progress accurately."
          onBack={() => router.replace("/(onboarding)/welcome")}
        />

        <NumberField
          label="Cigarettes per day"
          value={data.cigarettesPerDay}
          onChange={(v) => update({ cigarettesPerDay: v })}
          suffix="/ day"
        />
        <NumberField
          label="Cost of one pack"
          value={data.packCost}
          onChange={(v) => update({ packCost: v })}
          suffix="$"
        />
        <NumberField
          label="Cigarettes per pack"
          value={data.cigarettesPerPack}
          onChange={(v) => update({ cigarettesPerPack: v })}
        />
        <NumberField
          label="Years smoking"
          value={data.smokingYears}
          onChange={(v) => update({ smokingYears: v })}
          suffix="years"
        />
        <NumberField
          label="Previous quit attempts"
          value={data.previousQuitAttempts}
          onChange={(v) => update({ previousQuitAttempts: v })}
          placeholder="0"
        />

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium">What triggers your cravings?</Text>
          <Text variant="caption" color="secondary">
            Select all that apply
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {TRIGGER_OPTIONS.map(([key, label]) => (
              <Chip
                key={key}
                label={label}
                selected={data.primaryTriggers.includes(key)}
                onPress={() => {
                  const has = data.primaryTriggers.includes(key);
                  update({
                    primaryTriggers: has
                      ? data.primaryTriggers.filter((t) => t !== key)
                      : [...data.primaryTriggers, key],
                  });
                }}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium">Preferred quit method</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {QUIT_METHODS.map((m) => (
              <Chip
                key={m.key}
                label={m.label}
                selected={data.quitMethod === m.key}
                onPress={() => update({ quitMethod: m.key })}
              />
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

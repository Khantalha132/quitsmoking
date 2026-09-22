import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { NumberField } from "../../src/components/ui/NumberField";
import { Chip } from "../../src/components/ui/Chip";
import { StepDots } from "../../src/components/ui/StepDots";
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

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <StepDots total={5} current={1} />
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">Tell us about your smoking habits</Text>
          <Text variant="body" color="secondary">
            This helps us calculate accurate savings and progress for you.
          </Text>
        </View>

        <NumberField
          label="How many cigarettes do you smoke per day?"
          value={data.cigarettesPerDay}
          onChange={(v) => update({ cigarettesPerDay: v })}
          suffix="/ day"
        />
        <NumberField
          label="How much does one pack cost?"
          value={data.packCost}
          onChange={(v) => update({ packCost: v })}
          suffix="$"
        />
        <NumberField
          label="How many cigarettes are in your pack?"
          value={data.cigarettesPerPack}
          onChange={(v) => update({ cigarettesPerPack: v })}
        />
        <NumberField
          label="How long have you been smoking?"
          value={data.smokingYears}
          onChange={(v) => update({ smokingYears: v })}
          suffix="years"
        />
        <NumberField
          label="How many times have you tried to quit before?"
          value={data.previousQuitAttempts}
          onChange={(v) => update({ previousQuitAttempts: v })}
          placeholder="0"
        />

        <View style={{ gap: spacing.sm }}>
          <Text variant="bodyMedium" color="secondary">
            What usually triggers your cravings? Select all that apply.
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
          <Text variant="bodyMedium" color="secondary">
            What is your preferred quit method?
          </Text>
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

        <Button
          label="Continue"
          onPress={() => router.push("/(onboarding)/motivation")}
          disabled={data.cigarettesPerDay <= 0 || data.packCost <= 0 || data.cigarettesPerPack <= 0}
        />
      </View>
    </Screen>
  );
}

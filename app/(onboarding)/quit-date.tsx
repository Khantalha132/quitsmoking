import React, { useState } from "react";
import { Platform, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { StepDots } from "../../src/components/ui/StepDots";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";

export default function QuitDateScreen() {
  const { colors, spacing } = useAppTheme();
  const { data, update } = useOnboardingData();
  const [mode, setMode] = useState<"today" | "future">("today");
  const [showPicker, setShowPicker] = useState(false);

  const selectedDate = new Date(data.quitDate);

  const handleQuitToday = () => {
    setMode("today");
    update({ quitDate: new Date().toISOString() });
  };

  const handlePickDate = (_event: unknown, date?: Date) => {
    setShowPicker(Platform.OS === "ios");
    if (date) {
      update({ quitDate: date.toISOString() });
    }
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <StepDots total={5} current={3} />
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">When do you want to quit?</Text>
          <Text variant="body" color="secondary">
            Your smoke-free clock starts counting from this moment.
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Button
            label="Quit Today"
            variant={mode === "today" ? "primary" : "secondary"}
            onPress={handleQuitToday}
          />
          <Button
            label="Choose a Date"
            variant={mode === "future" ? "primary" : "secondary"}
            onPress={() => {
              setMode("future");
              setShowPicker(true);
            }}
          />
        </View>

        {mode === "future" && (
          <Card>
            <Text variant="bodyMedium" style={{ marginBottom: spacing.sm }}>
              Selected quit date
            </Text>
            <Text variant="h2">
              {selectedDate.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </Text>
            {Platform.OS === "android" && (
              <Button
                label="Change Date"
                variant="ghost"
                style={{ marginTop: spacing.md }}
                onPress={() => setShowPicker(true)}
              />
            )}
          </Card>
        )}

        {showPicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            minimumDate={new Date()}
            onChange={handlePickDate}
          />
        )}

        <Button label="Continue" onPress={() => router.push("/(onboarding)/account")} />
      </View>
    </Screen>
  );
}

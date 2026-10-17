import React, { useState } from "react";
import { Platform, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { OnboardingHeader } from "../../src/components/ui/OnboardingHeader";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";

export default function QuitDateScreen() {
  const { spacing } = useAppTheme();
  const { data, update } = useOnboardingData();
  const [mode, setMode] = useState<"today" | "future">("today");
  const [showPicker, setShowPicker] = useState(false);

  const selectedDate = new Date(data.quitDate);

  const handleQuitToday = () => {
    setMode("today");
    update({ quitDate: new Date().toISOString() });
  };

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label="Next"
            onPress={() => {
              // DEFAULTS.quitDate is captured at app launch, so refresh it for
              // "Quit today" or the clock would start hours in the past.
              if (mode === "today") update({ quitDate: new Date().toISOString() });
              router.push("/(onboarding)/account");
            }}
          />
          <Button label="Back" variant="secondary" onPress={() => router.back()} />
        </View>
      }
    >
      <View style={{ gap: spacing.xl }}>
        <OnboardingHeader
          stepIndex={2}
          title="When do you want to quit?"
          subtitle="Your smoke-free clock starts from this moment."
          onBack={() => router.back()}
        />

        <View style={{ gap: spacing.md }}>
          <Button
            label="Quit today"
            variant={mode === "today" ? "primary" : "secondary"}
            onPress={handleQuitToday}
          />
          <Button
            label="Choose a date"
            variant={mode === "future" ? "primary" : "secondary"}
            onPress={() => {
              setMode("future");
              setShowPicker(true);
            }}
          />
        </View>

        {mode === "future" && (
          <Card style={{ gap: spacing.sm }}>
            <Text variant="caption" color="secondary">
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
                label="Change date"
                variant="ghost"
                onPress={() => setShowPicker(true)}
              />
            )}
          </Card>
        )}

        {showPicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
            onValueChange={(_event, date) => {
              if (date) {
                update({ quitDate: date.toISOString() });
              }
              if (Platform.OS === "android") {
                setShowPicker(false);
              }
            }}
            onDismiss={() => setShowPicker(false)}
          />
        )}
      </View>
    </Screen>
  );
}

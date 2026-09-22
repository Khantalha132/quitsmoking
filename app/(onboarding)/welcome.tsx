import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingStatus } from "../../src/hooks/useOnboardingStatus";

export default function WelcomeScreen() {
  const { colors, spacing } = useAppTheme();
  const { markCompleted } = useOnboardingStatus();

  const handleHaveAccount = async () => {
    // Existing-account users skip straight to the app; sign-in itself is
    // optional and handled from Profile. See PRD: never force registration.
    await markCompleted();
    router.replace("/(tabs)/home");
  };

  return (
    <Screen scroll={false} edges={["top", "bottom"]}>
      <View style={{ flex: 1, justifyContent: "space-between" }}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.xl }}>
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: colors.primaryMuted,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 44 }}>🌱</Text>
          </View>
          <Text variant="display" style={{ textAlign: "center" }}>
            Your journey to a{"\n"}smoke-free life starts today.
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: "center", paddingHorizontal: spacing.lg }}>
            Track your progress, celebrate every milestone, and get support exactly when you need it.
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Button label="Get Started" onPress={() => router.push("/(onboarding)/smoking-info")} />
          <Button label="I already have an account" variant="ghost" onPress={handleHaveAccount} />
        </View>
      </View>
    </Screen>
  );
}

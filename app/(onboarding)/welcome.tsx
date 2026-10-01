import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";

/**
 * First-launch entry. Never marks onboarding complete from here —
 * existing users go to a real login screen; new users start the plan wizard.
 */
export default function WelcomeScreen() {
  const { colors, spacing } = useAppTheme();

  return (
    <Screen scroll={false} edges={["top", "bottom"]}>
      <View style={{ flex: 1, justifyContent: "space-between" }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: spacing.xl,
          }}
        >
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
          <Text
            variant="body"
            color="secondary"
            style={{ textAlign: "center", paddingHorizontal: spacing.lg }}
          >
            Track progress, resist cravings, save money, and reach milestones —
            with a plan built around you.
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Button
            label="Get Started"
            onPress={() => router.push("/(onboarding)/smoking-info")}
            accessibilityHint="Begin creating your quit plan"
          />
          <Button
            label="Log In"
            variant="secondary"
            onPress={() => router.push("/auth-login")}
            accessibilityHint="Sign in to an existing account on this device"
          />
          <Text
            variant="caption"
            color="tertiary"
            style={{ textAlign: "center", marginTop: spacing.xs }}
          >
            Free to use. Optional Premium removes ads and unlocks advanced tools.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

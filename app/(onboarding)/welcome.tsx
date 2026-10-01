import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";

/**
 * First screen after install:
 * - Create account → onboarding questions (habits → why → date → account)
 * - Log in → existing account
 * - Guest → same questions without forced registration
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
            paddingHorizontal: spacing.sm,
          }}
        >
          <View
            style={{
              width: 104,
              height: 104,
              borderRadius: 52,
              backgroundColor: colors.primaryMuted,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 48 }}>🌱</Text>
          </View>
          <Text variant="display" style={{ textAlign: "center" }}>
            Your journey to a{"\n"}smoke-free life
          </Text>
          <Text
            variant="body"
            color="secondary"
            style={{
              textAlign: "center",
              lineHeight: 24,
              paddingHorizontal: spacing.md,
            }}
          >
            Track progress, beat cravings, save money, and hit milestones — with a
            plan built around you.
          </Text>
        </View>

        <View style={{ gap: spacing.md, paddingBottom: spacing.sm }}>
          <Button
            label="Create account"
            onPress={() => router.push("/(onboarding)/smoking-info")}
            accessibilityHint="Start onboarding for a new plan"
          />
          <Button
            label="Log in"
            variant="secondary"
            onPress={() => router.push("/auth-login")}
            accessibilityHint="Sign in with an existing account"
          />
          <Button
            label="Continue as guest"
            variant="ghost"
            onPress={() => router.push("/(onboarding)/smoking-info")}
          />
          <Text
            variant="caption"
            color="tertiary"
            style={{ textAlign: "center", marginTop: spacing.xs }}
          >
            Free to use. Optional Premium removes ads.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

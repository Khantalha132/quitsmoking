import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { StepDots } from "../../src/components/ui/StepDots";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";
import { finalizeOnboarding } from "../../src/features/onboarding/finalizeOnboarding";
import { useOnboardingStatus } from "../../src/hooks/useOnboardingStatus";
import { authService } from "../../src/services/auth/authService";

export default function AccountScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { data, update } = useOnboardingData();
  const { markCompleted } = useOnboardingStatus();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");

  const complete = async () => {
    setSubmitting(true);
    setError(null);
    try {
      if (data.email.trim() && password) {
        await authService.signUpWithEmail({ email: data.email, password }, data.name);
      }
      await finalizeOnboarding(data);
      await markCompleted();
      router.replace("/(tabs)/home");
    } catch (e) {
      setError("Something went wrong saving your info. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <StepDots total={5} current={4} />
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">Create an account (optional)</Text>
          <Text variant="body" color="secondary">
            You can use the app fully without an account. Sign up anytime to back up your progress.
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <TextInput
            placeholder="Name"
            placeholderTextColor={colors.textTertiary}
            value={data.name}
            onChangeText={(v) => update({ name: v })}
            style={inputStyle}
            accessibilityLabel="Name"
          />
          <TextInput
            placeholder="Email"
            placeholderTextColor={colors.textTertiary}
            value={data.email}
            onChangeText={(v) => update({ email: v })}
            autoCapitalize="none"
            keyboardType="email-address"
            style={inputStyle}
            accessibilityLabel="Email"
          />
          <TextInput
            placeholder="Password"
            placeholderTextColor={colors.textTertiary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={inputStyle}
            accessibilityLabel="Password"
          />
        </View>

        {error ? (
          <Text variant="body" color="danger">
            {error}
          </Text>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <Button label="Create Account & Finish" onPress={complete} loading={submitting} disabled={!!data.email.trim() && password.length < 8} />
          <Button
            label="Continue without account"
            variant="ghost"
            onPress={complete}
            disabled={submitting}
          />
        </View>
      </View>
    </Screen>
  );
}

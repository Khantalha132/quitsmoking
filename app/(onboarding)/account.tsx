import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { OnboardingHeader } from "../../src/components/ui/OnboardingHeader";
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

  const inputStyle = {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  } as const;

  const complete = async (withAccount: boolean) => {
    setSubmitting(true);
    setError(null);
    try {
      if (withAccount && data.email.trim() && password) {
        await authService.signUpWithEmail(
          { email: data.email, password },
          data.name
        );
      }
      await finalizeOnboarding(data);
      await markCompleted();
      router.replace("/(tabs)/home");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canCreate =
    data.email.trim().includes("@") && password.length >= 8;

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button
            label="Create account & finish"
            onPress={() => complete(true)}
            loading={submitting}
            disabled={submitting || (data.email.trim().length > 0 && !canCreate)}
          />
          <Button
            label="Skip — continue without account"
            variant="secondary"
            onPress={() => complete(false)}
            disabled={submitting}
          />
          <Button
            label="Back"
            variant="ghost"
            onPress={() => router.back()}
            disabled={submitting}
          />
        </View>
      }
    >
      <View style={{ gap: spacing.xl }}>
        <OnboardingHeader
          stepIndex={3}
          title="Create your account"
          subtitle="Optional. You can use the app fully as a guest and sign up later."
          onBack={() => router.back()}
        />

        <View style={{ gap: spacing.md }}>
          <TextInput
            placeholder="Name (optional)"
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
            placeholder="Password (min 8 characters)"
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
        ) : (
          <Text variant="caption" color="tertiary">
            Already registered? Go back to Welcome and choose Log in.
          </Text>
        )}
      </View>
    </Screen>
  );
}

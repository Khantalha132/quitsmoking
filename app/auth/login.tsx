import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { authService } from "../../src/services/auth/authService";
import { useToast } from "../../src/components/ui/Toast";
import { useOnboardingStatus } from "../../src/hooks/useOnboardingStatus";
import { getSetting } from "../../src/services/database/settingsRepository";

export default function LoginScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { showToast } = useToast();
  const { completed } = useOnboardingStatus();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputStyle = {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
  } as const;

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      await authService.signInWithEmail(email, password);
      showToast("Welcome back.");
      const onboardingComplete =
        completed ?? (await getSetting<boolean>("qs.onboarding.completed")) ?? false;
      router.replace(
        onboardingComplete ? "/(tabs)/home" : "/(onboarding)/smoking-info"
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">Welcome back</Text>
          <Text color="secondary">
            Sign in to your Quit Smoking Coach account on this device.
          </Text>
        </View>
        <View style={{ gap: spacing.md }}>
          <TextInput
            accessibilityLabel="Email"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError(null);
            }}
            placeholder="Email address"
            placeholderTextColor={colors.textTertiary}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            style={inputStyle}
          />
          <TextInput
            accessibilityLabel="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setError(null);
            }}
            placeholder="Password"
            placeholderTextColor={colors.textTertiary}
            secureTextEntry
            autoComplete="password"
            style={inputStyle}
          />
        </View>
        {error ? <Text color="danger">{error}</Text> : null}
        <Button
          label="Sign In"
          onPress={submit}
          loading={loading}
          disabled={loading || !email.trim() || !password}
        />
        <Button
          label="Cancel"
          variant="secondary"
          onPress={() => router.back()}
          disabled={loading}
        />
        <Text variant="caption" color="tertiary">
          This build uses secure device-local credentials. Cloud account sync requires a configured
          backend.
        </Text>
      </View>
    </Screen>
  );
}

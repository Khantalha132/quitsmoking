import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { OnboardingHeader } from "../../src/components/ui/OnboardingHeader";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useOnboardingData } from "../../src/features/onboarding/OnboardingContext";
import { finalizeOnboarding } from "../../src/features/onboarding/finalizeOnboarding";
import { useOnboardingStatus } from "../../src/hooks/useOnboardingStatus";
import {
  authService,
  GoogleAuthError,
  FacebookAuthError,
  EmailAuthError,
} from "../../src/services/auth/authService";

type Mode = "choose" | "email-register" | "email-login";

export default function AccountScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { data, update } = useOnboardingData();
  const { markCompleted } = useOnboardingStatus();
  const [mode, setMode] = useState<Mode>("choose");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState(data.email || "");
  const [password, setPassword] = useState("");
  const [name, setName] = useState(data.name || "");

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

  const afterAuth = async () => {
    await finalizeOnboarding({ ...data, email: email || data.email, name: name || data.name });
    await markCompleted();
    router.replace("/(tabs)/home");
  };

  const withBusy = async (fn: () => Promise<void>) => {
    setSubmitting(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      if (
        (e instanceof GoogleAuthError || e instanceof FacebookAuthError) &&
        e.code === "CANCELLED"
      ) {
        setError("Sign-in was cancelled. You can try again.");
      } else if (e instanceof EmailAuthError) {
        setError(e.message);
      } else {
        setError(e instanceof Error ? e.message : "Authentication failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onGoogle = () =>
    withBusy(async () => {
      await authService.signInWithGoogle();
      await afterAuth();
    });

  const onFacebook = () =>
    withBusy(async () => {
      await authService.signInWithFacebook();
      await afterAuth();
    });

  const onEmailRegister = () =>
    withBusy(async () => {
      update({ email, name });
      await authService.signUpWithEmail(email, password, name || undefined);
      await afterAuth();
    });

  const onEmailLogin = () =>
    withBusy(async () => {
      await authService.signInWithEmail(email, password);
      await afterAuth();
    });

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          {mode === "choose" ? (
            <>
              <Button
                label="Continue with Google"
                onPress={onGoogle}
                loading={submitting}
                disabled={submitting}
              />
              <Button
                label="Continue with Facebook"
                variant="secondary"
                onPress={onFacebook}
                loading={submitting}
                disabled={submitting}
              />
              <Button
                label="Register with email"
                variant="secondary"
                onPress={() => {
                  setMode("email-register");
                  setError(null);
                }}
                disabled={submitting}
              />
              <Button
                label="Log in with email"
                variant="ghost"
                onPress={() => {
                  setMode("email-login");
                  setError(null);
                }}
                disabled={submitting}
              />
              <Button
                label="Back"
                variant="ghost"
                onPress={() => router.back()}
                disabled={submitting}
              />
            </>
          ) : (
            <>
              <Button
                label={mode === "email-register" ? "Create account" : "Log in"}
                onPress={mode === "email-register" ? onEmailRegister : onEmailLogin}
                loading={submitting}
                disabled={submitting || !email.trim() || password.length < 8}
              />
              <Button
                label="Back to options"
                variant="secondary"
                onPress={() => {
                  setMode("choose");
                  setError(null);
                }}
                disabled={submitting}
              />
            </>
          )}
        </View>
      }
    >
      <View style={{ gap: spacing.xl }}>
        <OnboardingHeader
          stepIndex={3}
          title={
            mode === "email-register"
              ? "Create your account"
              : mode === "email-login"
                ? "Log in with email"
                : "Sign in to continue"
          }
          subtitle={
            mode === "choose"
              ? "Choose Google, Facebook, or email. You need an account to use the app."
              : "Password stays on this device. Minimum 8 characters."
          }
          onBack={() => (mode === "choose" ? router.back() : setMode("choose"))}
        />

        {mode === "choose" ? (
          <Card style={{ gap: spacing.sm }}>
            <Text variant="bodyMedium">Sign-in options</Text>
            <Text variant="body" color="secondary">
              • Google — one-tap, best for Premium restore{"\n"}
              • Facebook — use your Facebook account{"\n"}
              • Email — register or log in with password
            </Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.md }}>
            {mode === "email-register" ? (
              <TextInput
                placeholder="Name (optional)"
                placeholderTextColor={colors.textTertiary}
                value={name}
                onChangeText={setName}
                style={inputStyle}
                accessibilityLabel="Name"
              />
            ) : null}
            <TextInput
              placeholder="Email"
              placeholderTextColor={colors.textTertiary}
              value={email}
              onChangeText={setEmail}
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
        )}

        {error ? (
          <Text variant="body" color="danger">
            {error}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

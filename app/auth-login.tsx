import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../src/components/ui/Screen";
import { Text } from "../src/components/ui/Text";
import { Button } from "../src/components/ui/Button";
import { Card } from "../src/components/ui/Card";
import { useAppTheme } from "../src/theme/ThemeProvider";
import { useToast } from "../src/components/ui/Toast";
import {
  authService,
  GoogleAuthError,
  FacebookAuthError,
  EmailAuthError,
} from "../src/services/auth/authService";
import { useOnboardingStatus } from "../src/hooks/useOnboardingStatus";
import { getSetting } from "../src/services/database/settingsRepository";

type Mode = "choose" | "email";

export default function AuthLoginScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { showToast } = useToast();
  const { completed, markCompleted } = useOnboardingStatus();
  const [mode, setMode] = useState<Mode>("choose");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  /** false = log in, true = create account */
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");

  const inputStyle = {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  } as const;

  const goAfterAuth = async () => {
    const onboardingDone =
      completed === true || !!(await getSetting<boolean>("qs.onboarding.completed"));
    if (onboardingDone) {
      await markCompleted();
      router.replace("/(tabs)/home");
    } else {
      router.replace("/(onboarding)/smoking-info");
    }
  };

  const withBusy = async (fn: () => Promise<void>) => {
    setLoading(true);
    setError(null);
    try {
      await fn();
      showToast(isRegister ? "Account created." : "Signed in successfully.");
      await goAfterAuth();
    } catch (e) {
      if (
        (e instanceof GoogleAuthError || e instanceof FacebookAuthError) &&
        e.code === "CANCELLED"
      ) {
        setError("Sign-in was cancelled. Choose a method and try again.");
      } else {
        setError(e instanceof Error ? e.message : "Authentication failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const canSubmitEmail = email.trim().includes("@") && password.length >= 8;

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ flex: 1, justifyContent: "space-between", gap: spacing.xl }}>
        <View style={{ gap: spacing.lg }}>
          <Text variant="h1">
            {mode === "choose"
              ? "Sign in"
              : isRegister
                ? "Create account"
                : "Log in with email"}
          </Text>
          <Text variant="body" color="secondary">
            {mode === "choose"
              ? "Pick one option below. Every path has a clear login button."
              : isRegister
                ? "Register with email and password (min 8 characters)."
                : "Enter the email and password for this device."}
          </Text>

          {mode === "email" ? (
            <View style={{ gap: spacing.md }}>
              {isRegister ? (
                <TextInput
                  placeholder="Name (optional)"
                  placeholderTextColor={colors.textTertiary}
                  value={name}
                  onChangeText={setName}
                  style={inputStyle}
                />
              ) : null}
              <TextInput
                placeholder="Email"
                placeholderTextColor={colors.textTertiary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                style={inputStyle}
              />
              <TextInput
                placeholder="Password (min 8 characters)"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                autoComplete={isRegister ? "password-new" : "password"}
                style={inputStyle}
              />
              <Button
                label={
                  isRegister
                    ? "Already have an account? Log in"
                    : "Need an account? Register"
                }
                variant="ghost"
                onPress={() => {
                  setIsRegister((v) => !v);
                  setError(null);
                }}
              />
            </View>
          ) : (
            <Card style={{ gap: spacing.sm }}>
              <Text variant="bodyMedium">Three ways to continue</Text>
              <Text variant="caption" color="secondary">
                1. Google · 2. Facebook · 3. Email register / log in
              </Text>
            </Card>
          )}

          {error ? (
            <Text variant="body" color="danger">
              {error}
            </Text>
          ) : null}
        </View>

        <View style={{ gap: spacing.md, paddingBottom: spacing.sm }}>
          {mode === "choose" ? (
            <>
              <Button
                label="Log in with Google"
                onPress={() =>
                  withBusy(async () => {
                    await authService.signInWithGoogle();
                  })
                }
                loading={loading}
                disabled={loading}
              />
              <Button
                label="Log in with Facebook"
                variant="secondary"
                onPress={() =>
                  withBusy(async () => {
                    await authService.signInWithFacebook();
                  })
                }
                loading={loading}
                disabled={loading}
              />
              <Button
                label="Register / Log in with email"
                variant="secondary"
                onPress={() => {
                  setMode("email");
                  setIsRegister(true);
                  setError(null);
                }}
                disabled={loading}
              />
              <Button
                label="Back"
                variant="ghost"
                onPress={() => router.back()}
                disabled={loading}
              />
            </>
          ) : (
            <>
              <Button
                label={isRegister ? "Register" : "Log in"}
                onPress={() =>
                  withBusy(async () => {
                    if (isRegister) {
                      await authService.signUpWithEmail(email, password, name || undefined);
                    } else {
                      await authService.signInWithEmail(email, password);
                    }
                  })
                }
                loading={loading}
                disabled={loading || !canSubmitEmail}
              />
              <Button
                label="Back to Google · Facebook · Email"
                variant="secondary"
                onPress={() => {
                  setMode("choose");
                  setError(null);
                }}
                disabled={loading}
              />
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}

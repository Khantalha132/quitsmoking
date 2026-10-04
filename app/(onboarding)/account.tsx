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
} from "../../src/services/auth/authService";

type Mode = "choose" | "email";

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
  /** New users should Register first */
  const [isRegister, setIsRegister] = useState(true);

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

  const afterAuth = async () => {
    await finalizeOnboarding({
      ...data,
      email: email || data.email,
      name: name || data.name,
    });
    await markCompleted();
    router.replace("/(tabs)/home");
  };

  const continueWithoutAccount = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await finalizeOnboarding({ ...data, name: "", email: "" });
      await markCompleted();
      router.replace("/(tabs)/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : "We couldn't save your quit plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const withBusy = async (fn: () => Promise<void>) => {
    setSubmitting(true);
    setError(null);
    try {
      await fn();
      await afterAuth();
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
      setSubmitting(false);
    }
  };

  const canSubmitEmail = email.trim().includes("@") && password.length >= 8;

  return (
    <Screen
      edges={["top", "bottom"]}
      footer={
        <View style={{ gap: spacing.sm }}>
          {mode === "choose" ? (
            <>
              <Button
                label="Log in with Google"
                onPress={() =>
                  withBusy(async () => {
                    await authService.signInWithGoogle();
                  })
                }
                loading={submitting}
                disabled={submitting}
              />
              <Button
                label="Log in with Facebook"
                variant="secondary"
                onPress={() =>
                  withBusy(async () => {
                    await authService.signInWithFacebook();
                  })
                }
                loading={submitting}
                disabled={submitting}
              />
              <Button
                label="Register / Log in with email"
                variant="secondary"
                onPress={() => {
                  setMode("email");
                  setIsRegister(true);
                  setError(null);
                }}
                disabled={submitting}
              />
              <Button
                label="Continue without an account"
                variant="ghost"
                onPress={continueWithoutAccount}
                loading={submitting}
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
                label={isRegister ? "Register" : "Log in"}
                onPress={() =>
                  withBusy(async () => {
                    update({ email, name });
                    if (isRegister) {
                      await authService.signUpWithEmail(email, password, name || undefined);
                    } else {
                      await authService.signInWithEmail(email, password);
                    }
                  })
                }
                loading={submitting}
                disabled={submitting || !canSubmitEmail}
              />
              <Button
                label="Back to sign-in options"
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
            mode === "email"
              ? isRegister
                ? "Register with email"
                : "Log in with email"
              : "Create your account"
          }
          subtitle={
            mode === "email"
              ? isRegister
                ? "Create an account on this device. Password stays private on your phone."
                : "Use the email and password you registered on this device."
              : "Choose Google, Facebook, or email, or continue without an account. Your quit data stays on this device."
          }
          onBack={() => (mode === "choose" ? router.back() : setMode("choose"))}
        />

        {mode === "choose" ? (
          <Card style={{ gap: spacing.sm }}>
            <Text variant="bodyMedium">Your progress, your choice</Text>
            <Text variant="body" color="secondary">
              1. Log in with Google{"\n"}
              2. Log in with Facebook{"\n"}
              3. Register or log in with email + password{"\n"}
              4. Continue without an account
            </Text>
          </Card>
        ) : (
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
              style={inputStyle}
            />
            <TextInput
              placeholder="Password (min 8 characters)"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={inputStyle}
            />
            <Button
              label={
                isRegister
                  ? "Already registered? Switch to Log in"
                  : "No account yet? Switch to Register"
              }
              variant="ghost"
              onPress={() => {
                setIsRegister((v) => !v);
                setError(null);
              }}
            />
            {!isRegister ? (
              <Text variant="caption" color="secondary">
                First time? You must Register once on this device before Log in works.
              </Text>
            ) : null}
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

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
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");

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
      showToast("Signed in successfully.");
      await goAfterAuth();
    } catch (e) {
      if (
        (e instanceof GoogleAuthError || e instanceof FacebookAuthError) &&
        e.code === "CANCELLED"
      ) {
        setError("Sign-in was cancelled. You can try again.");
      } else {
        const msg = e instanceof Error ? e.message : "Authentication failed.";
        setError(msg);
        if (!(e instanceof EmailAuthError)) showToast(msg, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ flex: 1, justifyContent: "space-between", gap: spacing.xl }}>
        <View style={{ gap: spacing.lg }}>
          <Text variant="h1">Welcome back</Text>
          <Text variant="body" color="secondary">
            Sign in with Google, Facebook, or the email account you registered on this device.
          </Text>

          {mode === "choose" ? (
            <Card style={{ gap: spacing.sm }}>
              <Text variant="bodyMedium">Choose a method</Text>
              <Text variant="caption" color="secondary">
                Social login needs a development/production build. Email works offline on this
                device.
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
                label={isRegister ? "Have an account? Log in" : "Need an account? Register"}
                variant="ghost"
                onPress={() => {
                  setIsRegister((v) => !v);
                  setError(null);
                }}
              />
            </View>
          )}

          {error ? (
            <Text variant="body" color="danger">
              {error}
            </Text>
          ) : null}
        </View>

        <View style={{ gap: spacing.sm }}>
          {mode === "choose" ? (
            <>
              <Button
                label="Continue with Google"
                onPress={() => withBusy(() => authService.signInWithGoogle().then(() => undefined))}
                loading={loading}
              />
              <Button
                label="Continue with Facebook"
                variant="secondary"
                onPress={() =>
                  withBusy(() => authService.signInWithFacebook().then(() => undefined))
                }
                loading={loading}
              />
              <Button
                label="Email & password"
                variant="secondary"
                onPress={() => {
                  setMode("email");
                  setError(null);
                }}
                disabled={loading}
              />
              <Button label="Back" variant="ghost" onPress={() => router.back()} disabled={loading} />
            </>
          ) : (
            <>
              <Button
                label={isRegister ? "Create account" : "Log in"}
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
                disabled={loading || !email.trim() || password.length < 8}
              />
              <Button
                label="Back to options"
                variant="secondary"
                onPress={() => setMode("choose")}
                disabled={loading}
              />
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}

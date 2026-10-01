import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../src/components/ui/Screen";
import { Text } from "../src/components/ui/Text";
import { Button } from "../src/components/ui/Button";
import { useAppTheme } from "../src/theme/ThemeProvider";
import { useToast } from "../src/components/ui/Toast";
import { authService } from "../src/services/auth/authService";
import { useOnboardingStatus } from "../src/hooks/useOnboardingStatus";

export default function AuthLoginScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { showToast } = useToast();
  const { markCompleted } = useOnboardingStatus();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const phoneAvailable = authService.isPhoneAuthAvailable();

  const inputStyle = {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  } as const;

  const submit = async () => {
    setLoading(true);
    try {
      if (mode === "signup") {
        await authService.signUpWithEmail({ email, password }, name || undefined);
        showToast("Account created on this device.");
      } else {
        await authService.signInWithEmail({ email, password });
        showToast("Signed in successfully.");
      }
      await markCompleted();
      router.replace("/(tabs)/home");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Authentication failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    email.trim().includes("@") && password.length >= (mode === "signup" ? 8 : 1);

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">{mode === "signin" ? "Log In" : "Create Account"}</Text>
          <Text color="secondary">
            {mode === "signin"
              ? "Sign in with email or phone to continue your smoke-free plan."
              : "Create an account to protect progress on this device."}
          </Text>
        </View>

        {phoneAvailable && (
          <Button
            label="Continue with phone (SMS code)"
            onPress={() => router.push("/auth/phone")}
          />
        )}

        {!phoneAvailable && (
          <Text variant="caption" color="tertiary">
            Phone SMS login activates when EXPO_PUBLIC_AUTH_API_BASE_URL points at the
            Twilio Verify backend.
          </Text>
        )}

        <View
          style={{
            height: 1,
            backgroundColor: colors.border,
            marginVertical: spacing.xs,
          }}
        />

        <Text variant="caption" color="secondary">
          Or use email
        </Text>

        <View style={{ gap: spacing.md }}>
          {mode === "signup" ? (
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Name (optional)"
              placeholderTextColor={colors.textTertiary}
              style={inputStyle}
              accessibilityLabel="Name"
            />
          ) : null}
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textTertiary}
            autoCapitalize="none"
            keyboardType="email-address"
            style={inputStyle}
            accessibilityLabel="Email"
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={mode === "signup" ? "Password (min 8 characters)" : "Password"}
            placeholderTextColor={colors.textTertiary}
            secureTextEntry
            style={inputStyle}
            accessibilityLabel="Password"
          />
        </View>

        <Button
          label={mode === "signin" ? "Log In with email" : "Create Account"}
          onPress={submit}
          loading={loading}
          disabled={!canSubmit}
        />

        <Button
          label={
            mode === "signin"
              ? "Need an account? Create one"
              : "Already have an account? Log in"
          }
          variant="ghost"
          onPress={() => setMode(mode === "signin" ? "signup" : "signin")}
        />

        <Button
          label="Continue without account"
          variant="secondary"
          onPress={() => router.push("/(onboarding)/smoking-info")}
        />

        <Button label="Back" variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

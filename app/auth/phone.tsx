import React, { useEffect, useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useToast } from "../../src/components/ui/Toast";
import { authService } from "../../src/services/auth/authService";
import { formatPhoneHint, OtpAuthError } from "../../src/services/auth/otpAuthService";
import { useOnboardingStatus } from "../../src/hooks/useOnboardingStatus";

type Step = "phone" | "code";

/**
 * Twilio Verify OTP flow.
 * Requires EXPO_PUBLIC_AUTH_API_BASE_URL pointing at the auth backend.
 * No codes are generated or checked on-device.
 */
export default function PhoneAuthScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { showToast } = useToast();
  const { markCompleted } = useOnboardingStatus();

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("+");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [maskedTo, setMaskedTo] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (resendIn <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setResendIn((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resendIn > 0]);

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

  if (!authService.isPhoneAuthAvailable()) {
    return (
      <Screen edges={["top", "bottom"]}>
        <View style={{ gap: spacing.lg }}>
          <Text variant="h1">Phone login unavailable</Text>
          <Text color="secondary">
            Phone OTP requires the auth API. Set{" "}
            <Text variant="bodyMedium">EXPO_PUBLIC_AUTH_API_BASE_URL</Text> to your
            running Twilio Verify backend (see backend/README.md), then restart Expo.
          </Text>
          <Button label="Use email instead" onPress={() => router.replace("/auth-login")} />
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const sendCode = async () => {
    const formatted = formatPhoneHint(phone);
    if (!/^\+[1-9]\d{7,14}$/.test(formatted)) {
      showToast("Use full number with country code, e.g. +14155552671", "error");
      return;
    }
    setLoading(true);
    try {
      const result = await authService.startPhoneOtp(formatted);
      setPhone(formatted);
      setMaskedTo(result.to);
      setStep("code");
      setCode("");
      setResendIn(result.resendAfterSeconds || 45);
      showToast("Verification code sent by SMS.");
    } catch (e) {
      const msg =
        e instanceof OtpAuthError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Could not send code.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const confirmCode = async () => {
    if (!/^\d{4,8}$/.test(code.trim())) {
      showToast("Enter the code from your SMS.", "error");
      return;
    }
    setLoading(true);
    try {
      await authService.verifyPhoneOtp(phone, code, name || undefined);
      await markCompleted();
      showToast("Signed in successfully.");
      router.replace("/(tabs)/home");
    } catch (e) {
      const msg =
        e instanceof OtpAuthError
          ? e.message
          : e instanceof Error
            ? e.message
            : "Verification failed.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">
            {step === "phone" ? "Phone number" : "Enter code"}
          </Text>
          <Text color="secondary">
            {step === "phone"
              ? "We'll send a one-time code by SMS via Twilio Verify. Standard carrier rates may apply."
              : `Enter the code sent to ${maskedTo || phone}.`}
          </Text>
        </View>

        {step === "phone" ? (
          <View style={{ gap: spacing.md }}>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 415 555 2671"
              placeholderTextColor={colors.textTertiary}
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              style={inputStyle}
              accessibilityLabel="Phone number with country code"
            />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Name (optional)"
              placeholderTextColor={colors.textTertiary}
              style={inputStyle}
              accessibilityLabel="Name"
            />
            <Button
              label="Send verification code"
              onPress={sendCode}
              loading={loading}
              disabled={phone.replace(/\D/g, "").length < 8}
            />
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            <TextInput
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 8))}
              placeholder="6-digit code"
              placeholderTextColor={colors.textTertiary}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              style={inputStyle}
              accessibilityLabel="Verification code"
            />
            <Button
              label="Verify & continue"
              onPress={confirmCode}
              loading={loading}
              disabled={code.length < 4}
            />
            <Button
              label={
                resendIn > 0
                  ? `Resend code in ${resendIn}s`
                  : "Resend code"
              }
              variant="secondary"
              onPress={sendCode}
              disabled={resendIn > 0 || loading}
            />
            <Button
              label="Change number"
              variant="ghost"
              onPress={() => {
                setStep("phone");
                setCode("");
              }}
            />
          </View>
        )}

        <Button label="Back" variant="ghost" onPress={() => router.back()} />

        <Text variant="caption" color="tertiary" style={{ textAlign: "center" }}>
          Codes are sent and checked by Twilio Verify on our server. This app never stores
          your Twilio credentials or generates codes itself.
        </Text>
      </View>
    </Screen>
  );
}

import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Lock } from "lucide-react-native";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "../ui/Text";
import { Button } from "../ui/Button";
import {
  authenticateWithBiometrics,
  canDeviceAuthenticate,
  getUnlockMethodLabel,
} from "../../services/biometricAuthService";

export function AppLockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const { colors, spacing } = useAppTheme();
  const [attempting, setAttempting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [buttonLabel, setButtonLabel] = useState("Unlock with fingerprint");
  const [hint, setHint] = useState("Your phone will ask for fingerprint, face, or PIN.");
  const inFlight = useRef(false);

  const tryUnlock = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setAttempting(true);
    setFailed(false);

    const canAuth = await canDeviceAuthenticate();
    if (!canAuth) {
      setAttempting(false);
      inFlight.current = false;
      setFailed(true);
      setHint(
        "No fingerprint or screen lock is set up on this phone. Add a fingerprint in Android Settings → Security, then try again."
      );
      return;
    }

    const success = await authenticateWithBiometrics();
    setAttempting(false);
    inFlight.current = false;
    if (success) {
      onUnlocked();
    } else {
      setFailed(true);
    }
  };

  useEffect(() => {
    getUnlockMethodLabel().then(setButtonLabel);
    const t = setTimeout(() => {
      void tryUnlock();
    }, 350);
    return () => clearTimeout(t);
    // Intentionally once on mount — prompt the system biometric sheet immediately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.lg,
          padding: spacing.xl,
        }}
      >
        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: colors.primaryMuted,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Lock color={colors.primary} size={40} />
        </View>
        <Text variant="h2" style={{ textAlign: "center" }}>
          Quit Smoking Coach is locked
        </Text>
        <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
          {hint}
        </Text>
        {failed && (
          <Text variant="caption" color="danger" style={{ textAlign: "center" }}>
            Unlock failed. Tap the button below to show the fingerprint prompt again.
          </Text>
        )}
        <View style={{ width: "100%", marginTop: spacing.md }}>
          <Button label={buttonLabel} onPress={tryUnlock} loading={attempting} />
        </View>
      </View>
    </SafeAreaView>
  );
}

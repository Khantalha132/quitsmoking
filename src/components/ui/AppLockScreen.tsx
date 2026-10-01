import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Fingerprint, Lock, ScanFace } from "lucide-react-native";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "../ui/Text";
import { Button } from "../ui/Button";
import {
  authenticateDetailed,
  getBiometricCapability,
  type BiometricCapability,
} from "../../services/biometricAuthService";

export function AppLockScreen({ onUnlocked }: { onUnlocked: () => void }) {
  const { colors, spacing } = useAppTheme();
  const [attempting, setAttempting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [cap, setCap] = useState<BiometricCapability | null>(null);
  const [hint, setHint] = useState(
    "Use your fingerprint, face, or device PIN to continue."
  );
  const inFlight = useRef(false);

  const tryUnlock = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setAttempting(true);
    setFailed(false);

    const capability = cap ?? (await getBiometricCapability());
    setCap(capability);

    if (!capability.canAuthenticate) {
      setAttempting(false);
      inFlight.current = false;
      setFailed(true);
      setHint(
        "No fingerprint, face unlock, or screen lock is set up. Add one in your phone’s Security settings, then try again."
      );
      return;
    }

    const result = await authenticateDetailed({
      promptMessage: "Unlock Quit Smoking Coach",
    });

    setAttempting(false);
    inFlight.current = false;

    if (result.success) {
      onUnlocked();
      return;
    }

    if (result.reason === "user_cancel" || result.reason === "system_cancel") {
      setFailed(false);
      setHint("Tap the button below when you’re ready to unlock.");
      return;
    }

    setFailed(true);
    if (result.reason === "lockout") {
      setHint("Too many attempts. Wait a moment, or use your device PIN when prompted.");
    } else if (result.errorMessage) {
      setHint(result.errorMessage);
    } else {
      setHint("Unlock didn’t succeed. Try again.");
    }
  };

  useEffect(() => {
    getBiometricCapability().then(setCap);
    const t = setTimeout(() => {
      void tryUnlock();
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buttonLabel = cap?.unlockButtonLabel ?? "Unlock";
  const Icon =
    cap?.primaryKind === "facial"
      ? ScanFace
      : cap?.primaryKind === "fingerprint"
        ? Fingerprint
        : Lock;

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
        accessibilityViewIsModal
        accessibilityLabel="App is locked"
      >
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: colors.primaryMuted,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon color={colors.primary} size={44} />
        </View>
        <Text variant="h2" style={{ textAlign: "center" }}>
          Quit Smoking Coach is locked
        </Text>
        <Text variant="body" color="secondary" style={{ textAlign: "center" }}>
          {hint}
        </Text>
        {failed && (
          <Text variant="caption" color="danger" style={{ textAlign: "center" }}>
            Authentication failed. You can try again below.
          </Text>
        )}
        <View style={{ width: "100%", marginTop: spacing.md, gap: spacing.sm }}>
          <Button
            label={buttonLabel}
            onPress={tryUnlock}
            loading={attempting}
            accessibilityHint="Opens the system biometric or PIN prompt"
          />
        </View>
        <Text variant="caption" color="tertiary" style={{ textAlign: "center" }}>
          Your progress stays private on this device until you unlock.
        </Text>
      </View>
    </SafeAreaView>
  );
}

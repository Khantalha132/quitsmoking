import * as LocalAuthentication from "expo-local-authentication";
import { getSetting, setSetting } from "./database/settingsRepository";

const APP_LOCK_ENABLED_KEY = "qs.appLock.enabled";

export async function isBiometricHardwareAvailable(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

/** True if the device can show fingerprint, face, iris, or a PIN/pattern fallback. */
export async function canDeviceAuthenticate(): Promise<boolean> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    return level !== LocalAuthentication.SecurityLevel.NONE;
  } catch {
    return false;
  }
}

export async function getUnlockMethodLabel(): Promise<string> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return "Unlock with fingerprint";
    }
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return "Unlock with Face ID";
    }
    if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      return "Unlock with iris";
    }
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level >= LocalAuthentication.SecurityLevel.SECRET) {
      return "Unlock with device PIN";
    }
  } catch {
    /* fall through */
  }
  return "Unlock";
}

export async function isAppLockEnabled(): Promise<boolean> {
  const value = await getSetting<boolean>(APP_LOCK_ENABLED_KEY);
  return !!value;
}

export async function setAppLockEnabled(enabled: boolean): Promise<void> {
  await setSetting(APP_LOCK_ENABLED_KEY, enabled);
}

/**
 * Prompts fingerprint / face / iris, then device PIN if biometrics are
 * unavailable. Returns false on cancel or failure — never throws.
 */
export async function authenticateWithBiometrics(): Promise<boolean> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) {
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock Quit Smoking Coach",
      fallbackLabel: "Use PIN",
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
      biometricsSecurityLevel: "weak",
    });
    return result.success;
  } catch {
    return false;
  }
}

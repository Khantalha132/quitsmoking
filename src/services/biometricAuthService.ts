import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import { getSetting, setSetting } from "./database/settingsRepository";

const APP_LOCK_ENABLED_KEY = "qs.appLock.enabled";
/** Seconds in background before re-lock. 0 = lock as soon as app backgrounds. */
const APP_LOCK_GRACE_KEY = "qs.appLock.graceSeconds";
const DEFAULT_GRACE_SECONDS = 0;

export type BiometricKind = "fingerprint" | "facial" | "iris" | "none";

export interface BiometricCapability {
  /** Hardware present (sensor exists) */
  hasHardware: boolean;
  /** User has enrolled at least one biometric */
  isEnrolled: boolean;
  /** Device has any unlock method (biometric or PIN/pattern) */
  canAuthenticate: boolean;
  /** Primary biometric type for UI copy */
  primaryKind: BiometricKind;
  /** Human label e.g. "Face ID", "Fingerprint", "device PIN" */
  methodLabel: string;
  /** Short button label e.g. "Unlock with Face ID" */
  unlockButtonLabel: string;
  securityLevel: "none" | "biometric" | "secret" | "unknown";
}

export type AuthFailureReason =
  | "not_available"
  | "not_enrolled"
  | "user_cancel"
  | "system_cancel"
  | "lockout"
  | "unknown";

export interface AuthResult {
  success: boolean;
  reason?: AuthFailureReason;
  errorMessage?: string;
}

function mapTypes(types: LocalAuthentication.AuthenticationType[]): BiometricKind {
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return "facial";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return "fingerprint";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return "iris";
  }
  return "none";
}

function labelsForKind(kind: BiometricKind, hasPinFallback: boolean): {
  methodLabel: string;
  unlockButtonLabel: string;
} {
  if (kind === "facial") {
    return {
      methodLabel: Platform.OS === "ios" ? "Face ID" : "Face unlock",
      unlockButtonLabel:
        Platform.OS === "ios" ? "Unlock with Face ID" : "Unlock with face",
    };
  }
  if (kind === "fingerprint") {
    return {
      methodLabel: Platform.OS === "ios" ? "Touch ID" : "Fingerprint",
      unlockButtonLabel:
        Platform.OS === "ios" ? "Unlock with Touch ID" : "Unlock with fingerprint",
    };
  }
  if (kind === "iris") {
    return {
      methodLabel: "Iris",
      unlockButtonLabel: "Unlock with iris",
    };
  }
  if (hasPinFallback) {
    return {
      methodLabel: "Device PIN",
      unlockButtonLabel: "Unlock with device PIN",
    };
  }
  return {
    methodLabel: "Not available",
    unlockButtonLabel: "Unlock",
  };
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  try {
    const [hasHardware, isEnrolled, types, level] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
      LocalAuthentication.getEnrolledLevelAsync(),
    ]);

    const primaryKind = mapTypes(types);
    const hasPinFallback = level >= LocalAuthentication.SecurityLevel.SECRET;
    const canAuthenticate = level !== LocalAuthentication.SecurityLevel.NONE;
    const { methodLabel, unlockButtonLabel } = labelsForKind(
      primaryKind,
      hasPinFallback
    );

    let securityLevel: BiometricCapability["securityLevel"] = "unknown";
    const SL = LocalAuthentication.SecurityLevel;
    // Prefer BIOMETRIC_STRONG / BIOMETRIC_WEAK — do not read deprecated SL.BIOMETRIC
    // (accessing it logs a console warning on current expo-local-authentication).
    const biometricStrong = (SL as { BIOMETRIC_STRONG?: number }).BIOMETRIC_STRONG;
    const biometricWeak = (SL as { BIOMETRIC_WEAK?: number }).BIOMETRIC_WEAK;
    if (level === SL.NONE) {
      securityLevel = "none";
    } else if (
      (biometricStrong != null && level === biometricStrong) ||
      (biometricWeak != null && level === biometricWeak) ||
      (typeof level === "number" && level > SL.SECRET)
    ) {
      securityLevel = "biometric";
    } else if (level === SL.SECRET) {
      securityLevel = "secret";
    }

    return {
      hasHardware,
      isEnrolled,
      canAuthenticate,
      primaryKind,
      methodLabel,
      unlockButtonLabel,
      securityLevel,
    };
  } catch {
    return {
      hasHardware: false,
      isEnrolled: false,
      canAuthenticate: false,
      primaryKind: "none",
      methodLabel: "Not available",
      unlockButtonLabel: "Unlock",
      securityLevel: "none",
    };
  }
}

export async function isBiometricHardwareAvailable(): Promise<boolean> {
  const cap = await getBiometricCapability();
  return cap.hasHardware && cap.isEnrolled;
}

/** True if the device can show fingerprint, face, iris, or a PIN/pattern fallback. */
export async function canDeviceAuthenticate(): Promise<boolean> {
  const cap = await getBiometricCapability();
  return cap.canAuthenticate;
}

export async function getUnlockMethodLabel(): Promise<string> {
  const cap = await getBiometricCapability();
  return cap.unlockButtonLabel;
}

export async function isAppLockEnabled(): Promise<boolean> {
  const value = await getSetting<boolean>(APP_LOCK_ENABLED_KEY);
  return !!value;
}

export async function setAppLockEnabled(enabled: boolean): Promise<void> {
  await setSetting(APP_LOCK_ENABLED_KEY, enabled);
}

export async function getAppLockGraceSeconds(): Promise<number> {
  const value = await getSetting<number>(APP_LOCK_GRACE_KEY);
  if (typeof value === "number" && value >= 0) return value;
  return DEFAULT_GRACE_SECONDS;
}

export async function setAppLockGraceSeconds(seconds: number): Promise<void> {
  await setSetting(APP_LOCK_GRACE_KEY, Math.max(0, Math.floor(seconds)));
}

function mapError(error?: string): AuthFailureReason {
  const e = (error || "").toLowerCase();
  if (e.includes("cancel") || e.includes("user_cancel")) return "user_cancel";
  if (e.includes("system_cancel") || e.includes("app_cancel")) return "system_cancel";
  if (e.includes("lockout") || e.includes("too many")) return "lockout";
  if (e.includes("not_enrolled") || e.includes("not enrolled")) return "not_enrolled";
  if (e.includes("not_available") || e.includes("hardware")) return "not_available";
  return "unknown";
}

/**
 * Prompts biometrics (Face ID / fingerprint / iris), with device PIN fallback.
 * Returns a structured result — never throws.
 */
export async function authenticateWithBiometrics(options?: {
  promptMessage?: string;
  /** Disable PIN/pattern fallback (biometric only) */
  biometricOnly?: boolean;
}): Promise<boolean> {
  const result = await authenticateDetailed(options);
  return result.success;
}

export async function authenticateDetailed(options?: {
  promptMessage?: string;
  cancelLabel?: string;
  fallbackLabel?: string;
  biometricOnly?: boolean;
}): Promise<AuthResult> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) {
      return {
        success: false,
        reason: "not_available",
        errorMessage:
          "No screen lock or biometrics are set up on this device. Add one in system Settings.",
      };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: options?.promptMessage ?? "Unlock Quit Smoking Coach",
      fallbackLabel: options?.fallbackLabel ?? "Use PIN",
      cancelLabel: options?.cancelLabel ?? "Cancel",
      disableDeviceFallback: options?.biometricOnly === true,
      // "strong" prefers Class 3 biometrics where available; still allows PIN fallback unless disabled
      biometricsSecurityLevel: "strong",
    });

    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      reason: mapError(result.error),
      errorMessage:
        result.error === "user_cancel" || result.error === "system_cancel"
          ? undefined
          : result.error || "Authentication failed",
    };
  } catch (e) {
    return {
      success: false,
      reason: "unknown",
      errorMessage: e instanceof Error ? e.message : "Authentication failed",
    };
  }
}

/**
 * Gate a sensitive action (export data, delete account, change lock settings).
 * If App Lock is off, still optionally requires auth when `force` is true.
 */
export async function confirmSensitiveAction(options?: {
  promptMessage?: string;
  /** Require auth even if App Lock is disabled */
  force?: boolean;
}): Promise<boolean> {
  const lockOn = await isAppLockEnabled();
  if (!lockOn && !options?.force) return true;
  return authenticateWithBiometrics({
    promptMessage: options?.promptMessage ?? "Confirm it's you",
  });
}

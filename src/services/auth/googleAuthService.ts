/**
 * Google Sign-In for production Android (and iOS when configured).
 *
 * Uses @react-native-google-signin/google-signin for the native account picker.
 * Requires:
 * - EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (OAuth Web client ID from Google Cloud)
 * - Android OAuth client with package com.quitsmoking.coach + release/debug SHA-1
 * - Native build (EAS / dev client) — not Expo Go
 *
 * Never put client secrets in the app. Only public client IDs.
 */
import { Platform } from "react-native";
import Constants from "expo-constants";
import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import { clearAuthTokens, saveAuthToken } from "../secureStore";
import type { User } from "../../types/models";

const WEB_CLIENT_ID = (process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "").trim();
const IOS_CLIENT_ID = (process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || "").trim();

export class GoogleAuthError extends Error {
  constructor(
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "GoogleAuthError";
  }
}

function isExpoGo(): boolean {
  try {
    if (Constants.appOwnership === "expo") return true;
    const env = (Constants as { executionEnvironment?: string }).executionEnvironment;
    if (env === "storeClient") return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function isGoogleAuthConfigured(): boolean {
  return WEB_CLIENT_ID.length > 0;
}

export function isGoogleAuthAvailable(): boolean {
  if (Platform.OS === "web") return false;
  if (isExpoGo()) return false;
  return isGoogleAuthConfigured();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getGoogleSignIn(): any | null {
  if (!isGoogleAuthAvailable()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require("@react-native-google-signin/google-signin");
  } catch {
    return null;
  }
}

let configured = false;

async function ensureConfigured(): Promise<void> {
  if (isExpoGo()) {
    throw new GoogleAuthError(
      "Google Sign-In requires a development or production build. It is not available in Expo Go.",
      "EXPO_GO"
    );
  }
  if (!WEB_CLIENT_ID) {
    throw new GoogleAuthError(
      "Google Sign-In is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID and rebuild.",
      "NOT_CONFIGURED"
    );
  }
  const mod = getGoogleSignIn();
  if (!mod?.GoogleSignin) {
    throw new GoogleAuthError(
      "Google Sign-In native module is missing. Rebuild the app with EAS after installing @react-native-google-signin/google-signin.",
      "MODULE_MISSING"
    );
  }
  if (!configured) {
    mod.GoogleSignin.configure({
      webClientId: WEB_CLIENT_ID,
      iosClientId: IOS_CLIENT_ID || undefined,
      offlineAccess: false,
      forceCodeForRefreshToken: false,
    });
    configured = true;
  }
}

export interface GoogleAuthResult {
  user: User;
  idToken: string;
  googleUserId: string;
}

/**
 * Opens the native Google account picker and returns a verified profile.
 * Does not continue on cancel — throws GoogleAuthError with code CANCELLED.
 */
export async function signInWithGoogle(): Promise<GoogleAuthResult> {
  await ensureConfigured();
  const mod = getGoogleSignIn()!;
  const { GoogleSignin, statusCodes, isSuccessResponse, isErrorWithCode } = mod;

  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  } catch {
    throw new GoogleAuthError(
      "Google Play Services is required for sign-in. Update Google Play Services and try again.",
      "PLAY_SERVICES"
    );
  }

  try {
    const response = await GoogleSignin.signIn();

    if (isErrorWithCode?.(response)) {
      if (response.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new GoogleAuthError("Sign-in was cancelled. Please try again when ready.", "CANCELLED");
      }
      if (response.code === statusCodes.IN_PROGRESS) {
        throw new GoogleAuthError("Sign-in is already in progress.", "IN_PROGRESS");
      }
      if (response.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new GoogleAuthError(
          "Google Play Services is unavailable on this device.",
          "PLAY_SERVICES"
        );
      }
      throw new GoogleAuthError(response.message || "Google Sign-In failed.", response.code);
    }

    // Library v13+ returns { type, data }
    const data = isSuccessResponse?.(response) ? response.data : response;
    const userInfo = data?.user ?? data;
    const idToken: string | undefined = data?.idToken ?? response?.idToken;

    if (!idToken) {
      throw new GoogleAuthError(
        "Google did not return an ID token. Check that the Web client ID is set and matches your Google Cloud OAuth client.",
        "NO_TOKEN"
      );
    }

    const email = (userInfo?.email as string | undefined)?.trim().toLowerCase() || null;
    const name = (userInfo?.name as string | undefined)?.trim() || null;
    const googleUserId = String(userInfo?.id || userInfo?.user?.id || "");

    if (!email && !googleUserId) {
      throw new GoogleAuthError("Google account information was incomplete. Please try again.", "INCOMPLETE");
    }

    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, {
      name: name || localUser.name,
      email,
      authProvider: "google",
    });

    await saveAuthToken(idToken, {
      provider: "google",
      subject: googleUserId || email,
    });

    return {
      user: {
        ...localUser,
        name: name || localUser.name,
        email,
        authProvider: "google",
      },
      idToken,
      googleUserId,
    };
  } catch (e) {
    if (e instanceof GoogleAuthError) throw e;
    const err = e as { code?: string; message?: string };
    if (err?.code === statusCodes?.SIGN_IN_CANCELLED || err?.code === "SIGN_IN_CANCELLED") {
      throw new GoogleAuthError("Sign-in was cancelled. Please try again when ready.", "CANCELLED");
    }
    throw new GoogleAuthError(
      err?.message || "Google Sign-In failed. Please try again.",
      err?.code
    );
  }
}

export async function signOutGoogle(): Promise<void> {
  try {
    const mod = getGoogleSignIn();
    if (mod?.GoogleSignin) {
      await mod.GoogleSignin.signOut();
    }
  } catch {
    /* ignore */
  }
  await clearAuthTokens();
  try {
    const user = await getOrCreateLocalUser();
    await updateUser(user.id, { authProvider: "none" });
  } catch {
    /* ignore */
  }
}

/** Silent check — whether a Google session is present in SecureStore. */
export async function hasGoogleSession(): Promise<boolean> {
  const { getAuthToken, getTokenMeta } = await import("../secureStore");
  const token = await getAuthToken();
  if (!token) return false;
  const meta = await getTokenMeta();
  return meta?.provider === "google" || token.split(".").length === 3;
}

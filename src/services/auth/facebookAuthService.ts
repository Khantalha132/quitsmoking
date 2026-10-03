/**
 * Facebook Login via react-native-fbsdk-next.
 * Requires EXPO_PUBLIC_FACEBOOK_APP_ID and a native build (not Expo Go).
 * Never put the App Secret in the mobile app.
 */
import { Platform } from "react-native";
import Constants from "expo-constants";
import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import { clearAuthTokens, saveAuthToken } from "../secureStore";
import type { User } from "../../types/models";

const APP_ID = (process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || "").trim();
const CLIENT_TOKEN = (process.env.EXPO_PUBLIC_FACEBOOK_CLIENT_TOKEN || "").trim();

export class FacebookAuthError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "FacebookAuthError";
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

export function isFacebookAuthConfigured(): boolean {
  return APP_ID.length > 0;
}

export function isFacebookAuthAvailable(): boolean {
  if (Platform.OS === "web") return false;
  if (isExpoGo()) return false;
  return isFacebookAuthConfigured();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getFB(): any | null {
  if (!isFacebookAuthAvailable()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require("react-native-fbsdk-next");
  } catch {
    return null;
  }
}

export interface FacebookAuthResult {
  user: User;
  accessToken: string;
  facebookUserId: string;
}

export async function signInWithFacebook(): Promise<FacebookAuthResult> {
  if (isExpoGo()) {
    throw new FacebookAuthError(
      "Facebook Login requires a development or production build. It is not available in Expo Go.",
      "EXPO_GO"
    );
  }
  if (!APP_ID) {
    throw new FacebookAuthError(
      "Facebook Login is not configured. Set EXPO_PUBLIC_FACEBOOK_APP_ID and rebuild.",
      "NOT_CONFIGURED"
    );
  }

  const FB = getFB();
  if (!FB?.LoginManager || !FB?.AccessToken || !FB?.Profile) {
    throw new FacebookAuthError(
      "Facebook SDK native module is missing. Install react-native-fbsdk-next and rebuild with EAS.",
      "MODULE_MISSING"
    );
  }

  try {
    const result = await FB.LoginManager.logInWithPermissions(["public_profile", "email"]);
    if (result.isCancelled) {
      throw new FacebookAuthError(
        "Facebook sign-in was cancelled. Please try again when ready.",
        "CANCELLED"
      );
    }

    const data = await FB.AccessToken.getCurrentAccessToken();
    if (!data?.accessToken) {
      throw new FacebookAuthError(
        "Facebook did not return an access token. Please try again.",
        "NO_TOKEN"
      );
    }

    let name: string | null = null;
    let email: string | null = null;
    let facebookUserId = String(data.userID || "");

    try {
      const profile = await FB.Profile.getCurrentProfile();
      if (profile) {
        name = profile.name || null;
        email = profile.email ? String(profile.email).toLowerCase() : null;
        facebookUserId = String(profile.userID || facebookUserId);
      }
    } catch {
      /* profile optional */
    }

    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, {
      name: name || localUser.name,
      email: email || localUser.email,
      authProvider: "facebook" as User["authProvider"],
    });

    await saveAuthToken(data.accessToken, {
      provider: "facebook",
      subject: facebookUserId || email,
    });

    return {
      user: {
        ...localUser,
        name: name || localUser.name,
        email: email || localUser.email,
        authProvider: "facebook" as User["authProvider"],
      },
      accessToken: data.accessToken,
      facebookUserId,
    };
  } catch (e) {
    if (e instanceof FacebookAuthError) throw e;
    const msg = e instanceof Error ? e.message : "Facebook Login failed.";
    if (/cancel/i.test(msg)) {
      throw new FacebookAuthError(
        "Facebook sign-in was cancelled. Please try again when ready.",
        "CANCELLED"
      );
    }
    throw new FacebookAuthError(msg, "FAILED");
  }
}

export async function signOutFacebook(): Promise<void> {
  try {
    const FB = getFB();
    if (FB?.LoginManager) {
      FB.LoginManager.logOut();
    }
  } catch {
    /* ignore */
  }
  await clearAuthTokens();
}

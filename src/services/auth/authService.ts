import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import {
  clearAuthTokens,
  getLocalCredential,
  saveAuthToken,
  saveLocalCredential,
  clearLocalCredential,
} from "../secureStore";
import { getAccessToken, endSession } from "./sessionService";
import type { User } from "../../types/models";
import {
  isOtpAuthConfigured,
  signOutOtp,
  startOtp,
  verifyOtp,
} from "./otpAuthService";

export interface AuthCredentials {
  email: string;
  password: string;
}
export interface AuthResult {
  user: User;
  token: string;
}

/**
 * Device-local email/password + optional Twilio Verify OTP (via backend).
 * OTP secrets never live in the app — only EXPO_PUBLIC_AUTH_API_BASE_URL.
 */
class AuthService {
  async signUpWithEmail(
    { email, password }: AuthCredentials,
    name?: string
  ): Promise<AuthResult> {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes("@")) throw new Error("Enter a valid email address.");
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    const existing = await getLocalCredential();
    if (existing && existing.email !== normalized) {
      throw new Error(
        "This device already has a local account. Sign in with that email or continue as guest."
      );
    }
    const localUser = await getOrCreateLocalUser();
    await saveLocalCredential(normalized, password);
    await updateUser(localUser.id, {
      name: name?.trim() || localUser.name,
      email: normalized,
      authProvider: "email",
    });
    const token = `local-session-${localUser.id}`;
    await saveAuthToken(token, { provider: "local_session" });
    return {
      user: {
        ...localUser,
        name: name?.trim() || localUser.name,
        email: normalized,
        authProvider: "email",
      },
      token,
    };
  }

  async signInWithEmail({ email, password }: AuthCredentials): Promise<AuthResult> {
    const normalized = email.trim().toLowerCase();
    const saved = await getLocalCredential();
    if (!saved || saved.email !== normalized || saved.password !== password) {
      throw new Error("Email or password is incorrect.");
    }
    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, { email: normalized, authProvider: "email" });
    const token = `local-session-${localUser.id}`;
    await saveAuthToken(token, { provider: "local_session" });
    return {
      user: { ...localUser, email: normalized, authProvider: "email" },
      token,
    };
  }

  /** Whether the auth API URL is set (Twilio path available). */
  isPhoneAuthAvailable(): boolean {
    return isOtpAuthConfigured();
  }

  async startPhoneOtp(phone: string) {
    return startOtp(phone);
  }

  async verifyPhoneOtp(phone: string, code: string, name?: string) {
    return verifyOtp(phone, code, name);
  }

  async signInWithGoogle(): Promise<AuthResult> {
    throw new Error("Google Sign-In is not configured in this build.");
  }
  async signInWithApple(): Promise<AuthResult> {
    throw new Error("Apple Sign-In is not configured in this build.");
  }

  async signOut(): Promise<void> {
    await signOutOtp();
    await endSession();
    await clearAuthTokens();
    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, { authProvider: "none" });
  }

  async clearLocalAccount(): Promise<void> {
    await clearLocalCredential();
    await clearAuthTokens();
  }

  async getSessionToken(): Promise<string | null> {
    return getAccessToken();
  }
}

export const authService = new AuthService();

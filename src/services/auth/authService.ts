import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import { clearAuthTokens, getAuthToken, getTokenMeta } from "../secureStore";
import { endSession, getAccessToken } from "./sessionService";
import {
  hasGoogleSession,
  isGoogleAuthAvailable,
  isGoogleAuthConfigured,
  signInWithGoogle as googleSignIn,
  signOutGoogle,
  GoogleAuthError,
} from "./googleAuthService";
import {
  isFacebookAuthAvailable,
  isFacebookAuthConfigured,
  signInWithFacebook as facebookSignIn,
  signOutFacebook,
  FacebookAuthError,
} from "./facebookAuthService";
import {
  signInWithEmail as emailSignIn,
  signUpWithEmail as emailSignUp,
  clearEmailAccount,
  EmailAuthError,
} from "./emailAuthService";
import type { User } from "../../types/models";

export interface AuthResult {
  user: User;
  token: string;
}

export { GoogleAuthError, FacebookAuthError, EmailAuthError };

/**
 * Multi-provider auth: Google, Facebook, email/password.
 */
class AuthService {
  isGoogleAvailable(): boolean {
    return isGoogleAuthAvailable();
  }
  isGoogleConfigured(): boolean {
    return isGoogleAuthConfigured();
  }
  isFacebookAvailable(): boolean {
    return isFacebookAuthAvailable();
  }
  isFacebookConfigured(): boolean {
    return isFacebookAuthConfigured();
  }

  async signInWithGoogle(): Promise<AuthResult> {
    const result = await googleSignIn();
    return { user: result.user, token: result.idToken };
  }

  async signInWithFacebook(): Promise<AuthResult> {
    const result = await facebookSignIn();
    return { user: result.user, token: result.accessToken };
  }

  async signUpWithEmail(email: string, password: string, name?: string): Promise<AuthResult> {
    return emailSignUp(email, password, name);
  }

  async signInWithEmail(email: string, password: string): Promise<AuthResult> {
    return emailSignIn(email, password);
  }

  async signOut(): Promise<void> {
    try {
      await signOutGoogle();
    } catch {
      /* ignore */
    }
    try {
      await signOutFacebook();
    } catch {
      /* ignore */
    }
    await endSession();
    await clearAuthTokens();
    try {
      const user = await getOrCreateLocalUser();
      await updateUser(user.id, { authProvider: "none" });
    } catch {
      /* ignore */
    }
  }

  async getSessionToken(): Promise<string | null> {
    return getAccessToken();
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await getAuthToken();
    if (!token) return false;
    const meta = await getTokenMeta();
    if (meta?.provider === "google" || meta?.provider === "facebook") return true;
    if (meta?.provider === "local_session") return true;
    return token.length > 0;
  }

  async getAuthenticatedUser(): Promise<User | null> {
    const ok = await this.isAuthenticated();
    if (!ok) return null;
    return getOrCreateLocalUser();
  }

  async clearSession(): Promise<void> {
    await clearAuthTokens();
    try {
      const user = await getOrCreateLocalUser();
      await updateUser(user.id, { authProvider: "none" });
    } catch {
      /* ignore */
    }
  }

  async clearEmailAccount(): Promise<void> {
    await clearEmailAccount();
  }
}

export const authService = new AuthService();

import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import { clearAuthTokens, saveAuthToken } from "../secureStore";
import type { User } from "../../types/models";

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  user: User;
  token: string;
}

/**
 * Pluggable auth provider contract. Swap `activeProvider` below for a real
 * FirebaseAuthProvider / SupabaseAuthProvider implementation when cloud
 * sync is wired up — the rest of the app only depends on this interface,
 * never on a specific backend SDK. This keeps auth fully optional: every
 * screen in the app must function with `LocalOnlyAuthProvider`.
 */
export interface AuthProvider {
  signUpWithEmail(creds: AuthCredentials, name?: string): Promise<AuthResult>;
  signInWithEmail(creds: AuthCredentials): Promise<AuthResult>;
  signInWithGoogle(): Promise<AuthResult>;
  signInWithApple(): Promise<AuthResult>;
  signOut(): Promise<void>;
}

/**
 * Default provider: no network calls. It upgrades the local-only user
 * record with a name/email so the UI can show "signed in" state, but does
 * NOT sync anything to a server. This is intentional — registering must
 * never be required to use the app (see PRD section 23/24).
 *
 * Replace with a real backend by implementing AuthProvider and swapping
 * the export below, e.g.:
 *   export const authService: AuthProvider = new FirebaseAuthProvider();
 */
class LocalOnlyAuthProvider implements AuthProvider {
  async signUpWithEmail({ email }: AuthCredentials, name?: string): Promise<AuthResult> {
    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, { name: name ?? localUser.name, email, authProvider: "email" });
    const token = `local-session-${localUser.id}`;
    await saveAuthToken(token);
    return { user: { ...localUser, name: name ?? localUser.name, email, authProvider: "email" }, token };
  }

  async signInWithEmail({ email }: AuthCredentials): Promise<AuthResult> {
    // No real backend configured — this stub cannot verify a password.
    // A production build MUST replace this provider before shipping
    // sign-in as anything other than "continue without account".
    throw new Error(
      "Email sign-in requires a configured backend (Firebase/Supabase). " +
        "Implement AuthProvider and set it as the active provider."
    );
  }

  async signInWithGoogle(): Promise<AuthResult> {
    throw new Error("Google Sign-In requires a configured backend provider.");
  }

  async signInWithApple(): Promise<AuthResult> {
    throw new Error("Apple Sign-In requires a configured backend provider.");
  }

  async signOut(): Promise<void> {
    await clearAuthTokens();
    const localUser = await getOrCreateLocalUser();
    await updateUser(localUser.id, { authProvider: "none" });
  }
}

export const authService: AuthProvider = new LocalOnlyAuthProvider();

/**
 * Email + password auth stored on-device in SecureStore.
 * Suitable for offline-first use. Not a cloud account until you add a backend.
 * Passwords never leave the device; no private secrets in env.
 */
import {
  clearAuthTokens,
  clearLocalCredential,
  getLocalCredential,
  saveAuthToken,
  saveLocalCredential,
} from "../secureStore";
import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import type { User } from "../../types/models";

export class EmailAuthError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "EmailAuthError";
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validateEmail(email: string): void {
  if (!email.includes("@") || email.length < 5) {
    throw new EmailAuthError("Enter a valid email address.", "INVALID_EMAIL");
  }
}

function validatePassword(password: string, forSignUp: boolean): void {
  if (!password || password.length < 8) {
    throw new EmailAuthError("Password must be at least 8 characters.", "WEAK_PASSWORD");
  }
  if (forSignUp && password.length > 128) {
    throw new EmailAuthError("Password is too long.", "WEAK_PASSWORD");
  }
}

export interface EmailAuthResult {
  user: User;
  token: string;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  name?: string
): Promise<EmailAuthResult> {
  const normalized = normalizeEmail(email);
  validateEmail(normalized);
  validatePassword(password, true);

  const existing = await getLocalCredential();
  if (existing && existing.email !== normalized) {
    throw new EmailAuthError(
      "This device already has an email account. Sign in with that email, or clear the account in Settings.",
      "ACCOUNT_EXISTS"
    );
  }
  if (existing && existing.email === normalized) {
    throw new EmailAuthError(
      "An account with this email already exists on this device. Please log in.",
      "ACCOUNT_EXISTS"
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
  await saveAuthToken(token, { provider: "local_session", subject: normalized });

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

export async function signInWithEmail(
  email: string,
  password: string
): Promise<EmailAuthResult> {
  const normalized = normalizeEmail(email);
  validateEmail(normalized);
  validatePassword(password, false);

  const saved = await getLocalCredential();
  if (!saved || saved.email !== normalized || saved.password !== password) {
    throw new EmailAuthError("Email or password is incorrect.", "INVALID_CREDENTIALS");
  }

  const localUser = await getOrCreateLocalUser();
  await updateUser(localUser.id, { email: normalized, authProvider: "email" });
  const token = `local-session-${localUser.id}`;
  await saveAuthToken(token, { provider: "local_session", subject: normalized });

  return {
    user: { ...localUser, email: normalized, authProvider: "email" },
    token,
  };
}

export async function clearEmailAccount(): Promise<void> {
  await clearLocalCredential();
  await clearAuthTokens();
}

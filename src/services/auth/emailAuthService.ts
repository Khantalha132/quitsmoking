/**
 * Email + password auth stored on-device in SecureStore.
 * Suitable for offline-first use. Passwords never leave the device
 * and are stored as a salted hash (never plaintext).
 */
import {
  clearAuthTokens,
  clearLocalCredential,
  getLocalCredential,
  saveAuthToken,
  saveLocalCredential,
  verifyLocalPassword,
  verifyPassword,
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

function validatePassword(password: string): void {
  if (!password || password.length < 8) {
    throw new EmailAuthError("Password must be at least 8 characters.", "WEAK_PASSWORD");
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
  validatePassword(password);

  const existing = await getLocalCredential();
  if (existing && existing.email === normalized) {
    throw new EmailAuthError(
      "This email is already registered on this device. Use Log in instead.",
      "ACCOUNT_EXISTS"
    );
  }
  if (existing && existing.email !== normalized) {
    throw new EmailAuthError(
      `This device already has an account (${existing.email}). Log in with that email, or clear the account in Settings.`,
      "ACCOUNT_EXISTS"
    );
  }

  const localUser = await getOrCreateLocalUser();
  // saveLocalCredential hashes the password before storing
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
  validatePassword(password);

  const saved = await getLocalCredential();
  if (!saved) {
    throw new EmailAuthError(
      "No email account on this device yet. Tap “Need an account? Register” to create one first.",
      "NO_ACCOUNT"
    );
  }
  if (saved.email !== normalized) {
    throw new EmailAuthError(
      `Wrong email. This device’s account is ${saved.email}.`,
      "WRONG_EMAIL"
    );
  }

  const ok = verifyPassword(password, saved.passwordHash);
  if (!ok) {
    throw new EmailAuthError("Incorrect password. Try again.", "WRONG_PASSWORD");
  }

  // Optional: re-hash if this was a legacy plaintext entry (migration)
  if (!saved.passwordHash.startsWith("v1$")) {
    await saveLocalCredential(normalized, password);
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

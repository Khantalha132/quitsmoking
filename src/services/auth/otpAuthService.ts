/**
 * Client for the Twilio Verify auth API.
 * Secrets stay on the backend. JWT access tokens are stored only in SecureStore
 * (iOS Keychain / Android Keystore) via secureStore.ts — never AsyncStorage.
 */
import {
  clearAuthTokens,
  getAuthToken,
  saveAuthToken,
} from "../secureStore";
import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
import type { User } from "../../types/models";

const BASE = (process.env.EXPO_PUBLIC_AUTH_API_BASE_URL || "").replace(/\/$/, "");

export function isOtpAuthConfigured(): boolean {
  return BASE.length > 0;
}

export class OtpAuthError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message);
    this.name = "OtpAuthError";
  }
}

async function api<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  if (!BASE) {
    throw new OtpAuthError(
      "Phone login is not configured. Set EXPO_PUBLIC_AUTH_API_BASE_URL to your auth API."
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: options.method || "POST",
      headers,
      body: options.body,
    });
  } catch {
    throw new OtpAuthError(
      "Cannot reach the authentication server. Check your connection and API URL."
    );
  }

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (res.status === 401) {
    // Session rejected — wipe local JWT so the UI can force re-login
    await clearAuthTokens();
  }

  if (!res.ok) {
    throw new OtpAuthError(
      data?.error || `Request failed (${res.status})`,
      res.status
    );
  }
  return data as T;
}

/** Normalize user input toward E.164 (backend validates strictly). */
export function formatPhoneHint(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  if (t.startsWith("+")) return t.replace(/[^\d+]/g, "");
  return `+${t.replace(/\D/g, "")}`;
}

export interface StartOtpResult {
  ok: boolean;
  status: string;
  to: string;
  channel: string;
  resendAfterSeconds: number;
}

export async function startOtp(phone: string): Promise<StartOtpResult> {
  const normalized = formatPhoneHint(phone);
  return api<StartOtpResult>("/auth/otp/start", {
    body: JSON.stringify({ phone: normalized }),
  });
}

export interface VerifyOtpResult {
  ok: boolean;
  token: string;
  phone: string;
  expiresIn: string;
}

/**
 * Verify SMS code with Twilio (via backend), store JWT in SecureStore, link profile.
 */
export async function verifyOtp(
  phone: string,
  code: string,
  name?: string
): Promise<{ user: User; token: string }> {
  const normalized = formatPhoneHint(phone);
  const result = await api<VerifyOtpResult>("/auth/otp/verify", {
    body: JSON.stringify({ phone: normalized, code: code.trim() }),
  });

  if (!result.token) {
    throw new OtpAuthError("Server did not return a session token.");
  }

  await saveAuthToken(result.token, {
    provider: "twilio_jwt",
    subject: result.phone,
  });

  const localUser = await getOrCreateLocalUser();
  await updateUser(localUser.id, {
    phone: result.phone,
    authProvider: "phone",
    name: name?.trim() || localUser.name,
  });

  const user: User = {
    ...localUser,
    phone: result.phone,
    authProvider: "phone",
    name: name?.trim() || localUser.name,
  };

  return { user, token: result.token };
}

export async function refreshSession(): Promise<string | null> {
  const existing = await getAuthToken();
  if (!existing || !BASE) return null;
  try {
    const res = await fetch(`${BASE}/auth/session/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${existing}`,
      },
    });
    if (res.status === 401) {
      await clearAuthTokens();
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string; phone?: string };
    if (!data.token) return null;
    await saveAuthToken(data.token, {
      provider: "twilio_jwt",
      subject: data.phone ?? null,
    });
    return data.token;
  } catch {
    return null;
  }
}

export async function signOutOtp(): Promise<void> {
  await clearAuthTokens();
  const localUser = await getOrCreateLocalUser();
  if (localUser.authProvider === "phone") {
    await updateUser(localUser.id, { authProvider: "none" });
  }
}

/** For debugging UI only — never returns the raw token. */
export async function hasSecureSession(): Promise<boolean> {
  const t = await getAuthToken();
  return !!t;
}

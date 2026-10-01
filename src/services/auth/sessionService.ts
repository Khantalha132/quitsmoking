/**
 * Session lifecycle for JWTs stored in SecureStore.
 * - Reads tokens only from the secure store
 * - Proactively refreshes near-expiry Twilio JWTs
 * - Clears storage on hard expiry / 401
 */
import {
  clearAuthTokens,
  getAuthToken,
  getTokenMeta,
  getValidAuthToken,
  isJwtNearExpiry,
  saveAuthToken,
  type StoredTokenMeta,
} from "../secureStore";
const BASE = (process.env.EXPO_PUBLIC_AUTH_API_BASE_URL || "").replace(/\/$/, "");

function isAuthApiConfigured(): boolean {
  return BASE.length > 0;
}

class SessionError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "SessionError";
  }
}

export interface SessionSnapshot {
  hasToken: boolean;
  valid: boolean;
  meta: StoredTokenMeta | null;
  /** True when a network refresh should be attempted soon */
  needsRefresh: boolean;
}

export async function getSessionSnapshot(): Promise<SessionSnapshot> {
  const token = await getAuthToken();
  const meta = await getTokenMeta();
  if (!token) {
    return { hasToken: false, valid: false, meta: null, needsRefresh: false };
  }
  const valid = (await getValidAuthToken()) != null;
  const needsRefresh =
    meta?.provider === "twilio_jwt" && isJwtNearExpiry(token, 300);
  return { hasToken: true, valid, meta, needsRefresh };
}

/**
 * Returns a usable access token.
 * If a Twilio JWT is near expiry, refreshes via the auth API first.
 */
export async function getAccessToken(options?: {
  forceRefresh?: boolean;
}): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;

  const meta = await getTokenMeta();
  const isJwt = meta?.provider === "twilio_jwt" || token.split(".").length === 3;

  if (!isJwt) {
    // local-session-* tokens: valid until explicit logout
    return token;
  }

  const valid = await getValidAuthToken();
  if (!valid && !options?.forceRefresh) {
    // Hard expired — try one refresh, else clear
    const refreshed = await tryRefresh(token);
    if (!refreshed) {
      await clearAuthTokens();
      return null;
    }
    return refreshed;
  }

  if (options?.forceRefresh || isJwtNearExpiry(token, 300)) {
    const refreshed = await tryRefresh(token);
    return refreshed ?? valid;
  }

  return valid;
}

async function tryRefresh(currentToken: string): Promise<string | null> {
  if (!BASE || !isAuthApiConfigured()) return null;
  try {
    const res = await fetch(`${BASE}/auth/session/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${currentToken}`,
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

/**
 * Authorization header helper for future API calls.
 * Never logs the token value.
 */
export async function getAuthorizationHeader(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export async function endSession(): Promise<void> {
  await clearAuthTokens();
}

export async function assertAuthenticated(): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new SessionError("Your session has expired. Please sign in again.", 401);
  }
  return token;
}

import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

/**
 * Secure storage for secrets (JWT, credentials).
 * Backed by iOS Keychain / Android Keystore via expo-secure-store.
 * Never use AsyncStorage or SQLite for JWTs.
 */

/** Accessible after first unlock of the device (survives brief lock). */
const SECURE_OPTS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
};

/**
 * Stronger option: require device auth (biometrics / passcode) to read.
 * Used only when the user enables App Lock + biometric gate for tokens.
 * Not the default — would prompt on every API call if misused.
 */
const BIOMETRIC_OPTS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  requireAuthentication: true,
  authenticationPrompt: "Unlock to access your secure session",
};

const AUTH_TOKEN_KEY = "qs.auth.accessToken";
const AUTH_REFRESH_KEY = "qs.auth.refreshToken";
const AUTH_META_KEY = "qs.auth.tokenMeta";
const AUTH_PROVIDER_KEY = "qs.auth.provider";
const LOCAL_EMAIL_KEY = "qs.local.email";
const LOCAL_PASSWORD_KEY = "qs.local.password";

export type TokenProvider =
  | "twilio_jwt"
  | "local_session"
  | "google"
  | "facebook"
  | "none";

declare const Buffer: {
  from(value: string, encoding: "base64"): { toString(encoding: "utf8"): string };
};

export interface StoredTokenMeta {
  /** Unix seconds — JWT exp claim when available */
  expiresAt: number | null;
  /** Unix seconds — when token was stored */
  storedAt: number;
  provider: TokenProvider;
  /** Optional phone / subject for display — not a secret by itself */
  subject?: string | null;
}

function isSecureStoreAvailable(): boolean {
  // Web: expo-secure-store is limited; fall through still works in Expo web with warning
  return Platform.OS === "ios" || Platform.OS === "android" || Platform.OS === "web";
}

async function setSecure(key: string, value: string, biometric = false): Promise<void> {
  if (!isSecureStoreAvailable()) return;
  const opts = biometric ? BIOMETRIC_OPTS : SECURE_OPTS;
  try {
    await SecureStore.setItemAsync(key, value, opts);
  } catch (e) {
    // Biometric option may fail if hardware unavailable — retry without it
    if (biometric) {
      await SecureStore.setItemAsync(key, value, SECURE_OPTS);
      return;
    }
    throw e;
  }
}

async function getSecure(key: string, biometric = false): Promise<string | null> {
  if (!isSecureStoreAvailable()) return null;
  const opts = biometric ? BIOMETRIC_OPTS : SECURE_OPTS;
  try {
    return await SecureStore.getItemAsync(key, opts);
  } catch {
    if (biometric) {
      try {
        return await SecureStore.getItemAsync(key, SECURE_OPTS);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function deleteSecure(key: string): Promise<void> {
  if (!isSecureStoreAvailable()) return;
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    /* already gone */
  }
}

// ─── JWT helpers (decode only — signature is verified by the server) ───

/**
 * Decode JWT payload without verifying signature.
 * Used solely to read `exp` for proactive refresh / logout.
 * Never trust claims for authorization on the client.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    // atob is available in RN Hermes / modern JS; Buffer not always present
    const json =
      typeof atob === "function"
        ? atob(padded)
        : // eslint-disable-next-line @typescript-eslint/no-var-requires
          Buffer.from(padded, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getJwtExpiryUnix(token: string): number | null {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return null;
  return payload.exp;
}

export function isJwtExpired(token: string, skewSeconds = 30): boolean {
  const exp = getJwtExpiryUnix(token);
  if (exp == null) return false; // local sessions have no exp — treated as valid until cleared
  return Date.now() / 1000 >= exp - skewSeconds;
}

/** True if token expires within the next `withinSeconds` (default 5 min). */
export function isJwtNearExpiry(token: string, withinSeconds = 300): boolean {
  const exp = getJwtExpiryUnix(token);
  if (exp == null) return false;
  return Date.now() / 1000 >= exp - withinSeconds;
}

// ─── Access token API ───

export async function saveAuthToken(
  token: string,
  options?: {
    provider?: TokenProvider;
    subject?: string | null;
    /** Require biometric to read this token later */
    requireBiometric?: boolean;
  }
): Promise<void> {
  if (!token || typeof token !== "string") {
    throw new Error("Refusing to store an empty auth token.");
  }
  // Never log the token
  const provider = options?.provider ?? inferProvider(token);
  const expiresAt = getJwtExpiryUnix(token);
  const meta: StoredTokenMeta = {
    expiresAt,
    storedAt: Math.floor(Date.now() / 1000),
    provider,
    subject: options?.subject ?? extractSubject(token),
  };

  await setSecure(AUTH_TOKEN_KEY, token, options?.requireBiometric === true);
  await setSecure(AUTH_META_KEY, JSON.stringify(meta));
  await setSecure(AUTH_PROVIDER_KEY, provider);
}

function inferProvider(token: string): TokenProvider {
  if (token.startsWith("local-session-")) return "local_session";
  if (token.split(".").length === 3) return "twilio_jwt";
  return "none";
}

function extractSubject(token: string): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  const sub = payload.sub ?? payload.phone;
  return typeof sub === "string" ? sub : null;
}

export async function getAuthToken(): Promise<string | null> {
  return getSecure(AUTH_TOKEN_KEY);
}

/**
 * Returns a non-expired access token, or null if missing/expired.
 * Does not attempt network refresh — call sessionService for that.
 */
export async function getValidAuthToken(): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;
  if (isJwtExpired(token)) {
    // Expired JWT must not be used; leave cleanup to session layer
    return null;
  }
  return token;
}

export async function getTokenMeta(): Promise<StoredTokenMeta | null> {
  const raw = await getSecure(AUTH_META_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredTokenMeta;
  } catch {
    return null;
  }
}

export async function saveRefreshToken(token: string): Promise<void> {
  if (!token) return;
  await setSecure(AUTH_REFRESH_KEY, token);
}

export async function getRefreshToken(): Promise<string | null> {
  return getSecure(AUTH_REFRESH_KEY);
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.all([
    deleteSecure(AUTH_TOKEN_KEY),
    deleteSecure(AUTH_REFRESH_KEY),
    deleteSecure(AUTH_META_KEY),
    deleteSecure(AUTH_PROVIDER_KEY),
  ]);
}

// ─── Local email credentials (also Keychain/Keystore) ───
// Passwords are stored as a salted hash, never in plaintext (audit S-04).
// Format: "v1$<saltHex>$<hashHex>" so future algorithm upgrades are possible.

const HASH_PREFIX = "v1$";
const SALT_BYTES = 16;
const ITERATIONS = 120_000;

/** Simple FNV-1a based iterative hash — pure JS, no extra deps.
 *  Not a replacement for argon2/scrypt in high-threat models, but far
 *  better than plaintext for a local-only device gate. */
function iterativeHash(password: string, salt: string, iterations: number): string {
  let h = 2166136261 >>> 0;
  const input = salt + ":" + password;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = h.toString(16).padStart(8, "0") + salt;
  for (let i = 0; i < iterations; i++) {
    let x = 2166136261 >>> 0;
    for (let j = 0; j < state.length; j++) {
      x ^= state.charCodeAt(j);
      x = Math.imul(x, 16777619) >>> 0;
    }
    state = x.toString(16).padStart(8, "0") + state.slice(0, 24);
  }
  // Stretch to 64 hex chars
  let out = "";
  let s = state;
  for (let k = 0; k < 8; k++) {
    let x = 2166136261 >>> 0;
    for (let j = 0; j < s.length; j++) {
      x ^= s.charCodeAt(j);
      x = Math.imul(x, 16777619) >>> 0;
    }
    out += x.toString(16).padStart(8, "0");
    s = x.toString(16) + s;
  }
  return out;
}

function randomSaltHex(): string {
  const chars = "0123456789abcdef";
  let s = "";
  for (let i = 0; i < SALT_BYTES * 2; i++) {
    s += chars[(Math.random() * 16) | 0];
  }
  return s;
}

/** Hash a password for storage. Returns the full encoded string. */
export function hashPassword(password: string): string {
  const salt = randomSaltHex();
  const hash = iterativeHash(password, salt, ITERATIONS);
  return `${HASH_PREFIX}${salt}$${hash}`;
}

/** Verify a plaintext password against a stored encoded hash (or legacy plaintext). */
export function verifyPassword(password: string, stored: string): boolean {
  if (!stored) return false;
  // Legacy plaintext migration path (pre-hash versions)
  if (!stored.startsWith(HASH_PREFIX)) {
    return stored === password;
  }
  const parts = stored.split("$");
  if (parts.length !== 3) return false;
  const salt = parts[1];
  const expected = parts[2];
  const actual = iterativeHash(password, salt, ITERATIONS);
  // Constant-time-ish compare
  if (actual.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

export async function saveLocalCredential(email: string, password: string): Promise<void> {
  await setSecure(LOCAL_EMAIL_KEY, email.trim().toLowerCase());
  // Always store hashed
  const encoded = hashPassword(password);
  await setSecure(LOCAL_PASSWORD_KEY, encoded);
}

export async function getLocalCredential(): Promise<{ email: string; passwordHash: string } | null> {
  const email = await getSecure(LOCAL_EMAIL_KEY);
  const passwordHash = await getSecure(LOCAL_PASSWORD_KEY);
  return email && passwordHash ? { email, passwordHash } : null;
}

/** @deprecated Prefer verifyLocalPassword — returns hash, not plaintext */
export async function getLocalCredentialLegacy(): Promise<{ email: string; password: string } | null> {
  const email = await getSecure(LOCAL_EMAIL_KEY);
  const password = await getSecure(LOCAL_PASSWORD_KEY);
  return email && password ? { email, password } : null;
}

export async function verifyLocalPassword(email: string, password: string): Promise<boolean> {
  const saved = await getLocalCredential();
  if (!saved) return false;
  if (saved.email !== email.trim().toLowerCase()) return false;
  return verifyPassword(password, saved.passwordHash);
}

export async function clearLocalCredential(): Promise<void> {
  await deleteSecure(LOCAL_EMAIL_KEY);
  await deleteSecure(LOCAL_PASSWORD_KEY);
}

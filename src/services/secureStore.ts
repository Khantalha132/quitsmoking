import * as SecureStore from "expo-secure-store";

/**
 * Wrapper around expo-secure-store for anything sensitive: auth tokens,
 * refresh tokens, cached credentials. Non-sensitive app settings should
 * use src/services/database/settingsRepository.ts (SQLite) instead —
 * SecureStore has stricter size limits and is backed by Keychain/Keystore.
 */
const AUTH_TOKEN_KEY = "qs.auth.token";
const AUTH_REFRESH_KEY = "qs.auth.refreshToken";

export async function saveAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function saveRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(AUTH_REFRESH_KEY, token);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(AUTH_REFRESH_KEY);
}

export async function clearAuthTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(AUTH_REFRESH_KEY);
}

const LOCAL_EMAIL_KEY = "qs.local.email";
const LOCAL_PASSWORD_KEY = "qs.local.password";

export async function saveLocalCredential(email: string, password: string): Promise<void> {
  await SecureStore.setItemAsync(LOCAL_EMAIL_KEY, email.trim().toLowerCase());
  await SecureStore.setItemAsync(LOCAL_PASSWORD_KEY, password);
}

export async function getLocalCredential(): Promise<{ email: string; password: string } | null> {
  const email = await SecureStore.getItemAsync(LOCAL_EMAIL_KEY);
  const password = await SecureStore.getItemAsync(LOCAL_PASSWORD_KEY);
  return email && password ? { email, password } : null;
}

export async function clearLocalCredential(): Promise<void> {
  await SecureStore.deleteItemAsync(LOCAL_EMAIL_KEY);
  await SecureStore.deleteItemAsync(LOCAL_PASSWORD_KEY);
}

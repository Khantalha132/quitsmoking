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

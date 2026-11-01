/**
 * SAFE AdMob service (default / shared).
 * Never imports react-native-google-mobile-ads — that package crashes when the
 * native module is missing (Expo Go, incomplete dev clients).
 */

export function isAdsSupported(): boolean {
  return false;
}

export async function initializeAds(): Promise<boolean> {
  return false;
}

export async function canRequestAds(): Promise<boolean> {
  return false;
}

export function getBannerUnitId(): string | null {
  return null;
}

export async function preloadInterstitial(): Promise<void> {}

export async function showInterstitial(): Promise<boolean> {
  return false;
}

export async function preloadRewarded(): Promise<void> {}

export async function showRewardedAd(): Promise<boolean> {
  return false;
}

export function getAdsModule(): null {
  return null;
}

/**
 * SAFE AdMob service for Expo Go / incomplete dev clients.
 *
 * react-native-google-mobile-ads crashes on import when RNGoogleMobileAdsModule
 * is missing from the native binary. This file never requires that package.
 *
 * Ads work only after you build a native binary that includes the AdMob plugin
 * (EAS development / preview / production). Until then, every function is a no-op.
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

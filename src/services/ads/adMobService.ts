import { Platform } from "react-native";

// react-native-google-mobile-ads is a native module. Expo Go does not include
// that native module, so the app must not import it eagerly while running in
// Expo Go. A production/dev native build created with the config plugin will
// load it normally.
let initialized = false;
let adsModule: any | null = null;
let loadAttempted = false;

function getAdsModule(): any | null {
  if (loadAttempted) return adsModule;
  loadAttempted = true;

  if (Platform.OS === "web") return null;

  try {
    // Deliberately require lazily so Expo Go can still launch without the
    // RNGoogleMobileAdsModule native implementation.
    adsModule = require("react-native-google-mobile-ads");
  } catch {
    adsModule = null;
  }

  return adsModule;
}

export async function initializeAds(): Promise<boolean> {
  if (Platform.OS === "web" || initialized) return false;

  const ads = getAdsModule();
  if (!ads) return false;

  try {
    await ads.AdsConsent?.gatherConsent?.();
  } catch {
    // A previous consent decision may already be available.
  }

  try {
    await ads.default?.().initialize?.();
    initialized = true;
    return true;
  } catch {
    return false;
  }
}

export async function canRequestAds(): Promise<boolean> {
  if (Platform.OS === "web") return false;

  const ads = getAdsModule();
  if (!ads) return false;

  try {
    const info = await ads.AdsConsent?.getConsentInfo?.();
    return info?.canRequestAds ?? false;
  } catch {
    return false;
  }
}

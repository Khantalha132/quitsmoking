import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Google Mobile Ads requires a custom native binary (dev client or store build).
 * Expo Go does NOT ship RNGoogleMobileAdsModule — requiring the package there
 * throws Invariant Violation from TurboModuleRegistry. We therefore never
 * attempt the require when running inside Expo Go or on web.
 */
function isExpoGo(): boolean {
  // Expo SDK 49+ prefers executionEnvironment; appOwnership is the legacy signal.
  // Treat anything that is not a standalone/bare/dev-client binary as Expo Go.
  const env = Constants.executionEnvironment;
  if (env === "storeClient") return true;
  if (Constants.appOwnership === "expo") return true;
  // expo-dev-client sets executionEnvironment to "bare" or leaves ownership null.
  // Only allow native ads when we are clearly NOT in the store client.
  if (env === "standalone" || env === "bare") return false;
  // Unknown / missing signals → stay safe (do not load native ads module).
  if (env == null && Constants.appOwnership == null) return true;
  return false;
}

let initialized = false;
let adsModule: any | null = null;
let loadAttempted = false;
let interstitial: any | null = null;
let rewarded: any | null = null;
let interstitialLoading = false;
let rewardedLoading = false;

function getAdsModule(): any | null {
  if (loadAttempted) return adsModule;
  loadAttempted = true;

  // Hard gate: never touch the native package in Expo Go / web.
  if (Platform.OS === "web" || isExpoGo()) {
    adsModule = null;
    return null;
  }

  try {
    // Only reached in a real native binary (expo-dev-client / production).
    // Dynamic require so Metro does not eagerly evaluate the package at import time
    // in environments that lack RNGoogleMobileAdsModule.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    adsModule = require("react-native-google-mobile-ads");
  } catch {
    adsModule = null;
  }

  return adsModule;
}

export function isAdsSupported(): boolean {
  if (Platform.OS === "web" || isExpoGo()) return false;
  return !!getAdsModule();
}

export async function initializeAds(): Promise<boolean> {
  // Must check Expo Go BEFORE any path that could call getAdsModule/require.
  if (Platform.OS === "web" || isExpoGo() || initialized) return false;

  const ads = getAdsModule();
  if (!ads) return false;

  try {
    // UMP consent (required in EEA/UK). Safe no-op if already decided.
    if (ads.AdsConsent?.gatherConsent) {
      await ads.AdsConsent.gatherConsent();
    }
  } catch {
    // Previous consent or non-EEA region — continue.
  }

  try {
    const mobileAds = ads.default?.() ?? ads.mobileAds?.();
    if (mobileAds?.initialize) {
      await mobileAds.initialize();
    } else if (typeof ads.initialize === "function") {
      await ads.initialize();
    }
    initialized = true;

    // Preload interstitial + rewarded for better fill rate / lower latency.
    preloadInterstitial().catch(() => {});
    preloadRewarded().catch(() => {});

    return true;
  } catch {
    return false;
  }
}

export async function canRequestAds(): Promise<boolean> {
  if (!isAdsSupported()) return false;

  const ads = getAdsModule();
  if (!ads) return false;

  try {
    if (ads.AdsConsent?.getConsentInfo) {
      const info = await ads.AdsConsent.getConsentInfo();
      return info?.canRequestAds ?? true;
    }
    return true;
  } catch {
    return true; // Fail open outside regulated regions
  }
}

function bannerUnitId(ads: any): string {
  const configuredId =
    Platform.OS === "ios"
      ? process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID
      : process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_UNIT_ID ||
        process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID;
  return (
    configuredId ||
    ads.TestIds?.BANNER ||
    "ca-app-pub-3940256099942544/6300978111"
  );
}

function interstitialUnitId(ads: any): string {
  const configuredId =
    Platform.OS === "ios"
      ? process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_UNIT_ID
      : process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_UNIT_ID ||
        process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID;
  return (
    configuredId ||
    ads.TestIds?.INTERSTITIAL ||
    "ca-app-pub-3940256099942544/1033173712"
  );
}

function rewardedUnitId(ads: any): string {
  const configuredId =
    Platform.OS === "ios"
      ? process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID
      : process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_UNIT_ID ||
        process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID;
  return (
    configuredId ||
    ads.TestIds?.REWARDED ||
    "ca-app-pub-3940256099942544/5224354917"
  );
}

export function getBannerUnitId(): string | null {
  const ads = getAdsModule();
  if (!ads) return null;
  return bannerUnitId(ads);
}

export async function preloadInterstitial(): Promise<void> {
  if (!isAdsSupported() || interstitialLoading) return;
  const ads = getAdsModule();
  if (!ads?.InterstitialAd) return;

  interstitialLoading = true;
  try {
    const canShow = await canRequestAds();
    if (!canShow) return;

    const unitId = interstitialUnitId(ads);
    const ad = ads.InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    ad.addAdEventListener(ads.AdEventType.LOADED, () => {
      interstitial = ad;
      interstitialLoading = false;
    });
    ad.addAdEventListener(ads.AdEventType.ERROR, () => {
      interstitial = null;
      interstitialLoading = false;
    });
    ad.addAdEventListener(ads.AdEventType.CLOSED, () => {
      interstitial = null;
      // Reload for next opportunity
      preloadInterstitial().catch(() => {});
    });

    ad.load();
  } catch {
    interstitialLoading = false;
  }
}

export async function showInterstitial(): Promise<boolean> {
  if (!isAdsSupported()) return false;
  try {
    if (!interstitial) {
      await preloadInterstitial();
      return false; // not ready yet — caller should not block UX
    }
    await interstitial.show();
    return true;
  } catch {
    interstitial = null;
    preloadInterstitial().catch(() => {});
    return false;
  }
}

export async function preloadRewarded(): Promise<void> {
  if (!isAdsSupported() || rewardedLoading) return;
  const ads = getAdsModule();
  if (!ads?.RewardedAd) return;

  rewardedLoading = true;
  try {
    const canShow = await canRequestAds();
    if (!canShow) return;

    const unitId = rewardedUnitId(ads);
    const ad = ads.RewardedAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    ad.addAdEventListener(ads.AdEventType.LOADED, () => {
      rewarded = ad;
      rewardedLoading = false;
    });
    ad.addAdEventListener(ads.AdEventType.ERROR, () => {
      rewarded = null;
      rewardedLoading = false;
    });
    ad.addAdEventListener(ads.AdEventType.CLOSED, () => {
      rewarded = null;
      preloadRewarded().catch(() => {});
    });

    ad.load();
  } catch {
    rewardedLoading = false;
  }
}

/**
 * Shows a rewarded ad. Resolves true if the user earned the reward.
 * Never throws — safe to call from UI.
 */
export async function showRewardedAd(): Promise<boolean> {
  if (!isAdsSupported()) return false;
  const ads = getAdsModule();
  if (!ads) return false;

  return new Promise((resolve) => {
    let earned = false;

    const finish = (value: boolean) => {
      resolve(value);
    };

    try {
      if (!rewarded) {
        preloadRewarded().catch(() => {});
        finish(false);
        return;
      }

      const rewardListener = rewarded.addAdEventListener(
        ads.RewardedAdEventType?.EARNED_REWARD ?? "rewarded_earned_reward",
        () => {
          earned = true;
        }
      );
      const closedListener = rewarded.addAdEventListener(
        ads.AdEventType.CLOSED,
        () => {
          try {
            rewardListener?.();
            closedListener?.();
          } catch {
            /* ignore */
          }
          finish(earned);
        }
      );

      rewarded.show().catch(() => finish(false));
    } catch {
      finish(false);
    }
  });
}

export { getAdsModule };

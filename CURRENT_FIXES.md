# Current fixes (v5 → patched)

## 1. Expo Go crash: RNGoogleMobileAdsModule

**Cause:** `require("react-native-google-mobile-ads")` runs inside Expo Go, which has no native module → TurboModuleRegistry invariant.

**Fix:** `src/services/ads/adMobService.ts` and `BannerAd.tsx` detect `Constants.appOwnership === "expo"` and **never** require the package. Same pattern applied to RevenueCat in `subscriptionService.ts`.

Result: Expo Go launches cleanly. Ads/IAP only activate in a real native binary (dev client / EAS / `expo run:android`).

## 2. Android SDK / adb not found

Environmental on the developer machine — not an app bug.  
Install Android Studio + set `ANDROID_HOME`, **or** use EAS Build (recommended). Full steps in `RUN_AND_MONETIZE.md`.

## 3. Monetization completeness

- Banner ads on Home, Progress, Journal (hidden for Premium)
- Interstitial after journal save (free users only)
- Rewarded ad API: `showRewardedAd()` ready for opt-in rewards
- UMP consent gathering on init
- $5 lifetime Premium via RevenueCat (lazy-loaded)

## How to verify

```bat
npx expo start --clear
```

Must open without the TurboModule error.  
For real ad impressions: `eas build -p android --profile preview` (or local SDK + `expo run:android`).

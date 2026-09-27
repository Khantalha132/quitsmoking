# Quit Smoking Coach — Run, Fix, Monetize

## What was fixed in this build

1. **Expo Go crash (`RNGoogleMobileAdsModule`)**  
   Ads and RevenueCat are **never required** when `Constants.appOwnership === "expo"`.  
   The app launches cleanly in Expo Go for UI/feature testing.  
   Real ads/IAP only load in a **development build** or **production binary**.

2. **Full AdMob stack for passive income**  
   - Banner (home, progress, journal)  
   - Interstitial (after saving a journal entry — natural break)  
   - Rewarded (API ready via `showRewardedAd()`)  
   - UMP consent for EEA/UK  
   - Premium users see **zero ads**

3. **RevenueCat / $5 lifetime Premium**  
   Lazy-loaded so Expo Go never crashes. Local preview provider works for testing.

---

## Why `npx expo run:android` failed on your PC

```
Failed to resolve the Android SDK path.
'adb' is not recognized
```

You do **not** have the Android SDK installed (or `ANDROID_HOME` is not set).  
Expo Go can run the JS app without the SDK. **Native modules (AdMob, Purchases) require a real native build**, which needs the SDK **or** EAS Build (cloud).

### Option A — Recommended: EAS Build (no local Android SDK)

```bat
npm install -g eas-cli
eas login
cd D:\quitsmoking
eas build:configure
eas build -p android --profile preview
```

Install the resulting APK on your phone. Ads + purchases work.

### Option B — Local Android SDK (for `expo run:android`)

1. Install **Android Studio**: https://developer.android.com/studio  
2. Open SDK Manager → install:
   - Android SDK Platform 35 (or latest)
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
   - Android Emulator
3. Set environment variables (PowerShell as your user):

```powershell
setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
setx PATH "$env:PATH;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator"
```

4. **Close and reopen** the terminal, then verify:

```powershell
echo $env:ANDROID_HOME
adb version
```

5. Create an emulator (Device Manager in Android Studio) or enable USB debugging on a phone.

6. Rebuild native project and run:

```bat
cd D:\quitsmoking
npx expo prebuild --clean
npx expo run:android
```

---

## Daily workflow while developing UI

Use **Expo Go** (no ads, no crash):

```bat
npx expo start
```

When you need to test real ads / IAP, use a **dev client**:

```bat
npx expo install expo-dev-client
eas build -p android --profile development
```

Then `npx expo start --dev-client`.

---

## Monetization checklist (passive income)

### 1. AdMob (primary recurring revenue)

1. https://admob.google.com → create app with package `com.quitsmoking.coach`
2. Create ad units: Banner, Interstitial, Rewarded
3. Copy App ID + unit IDs into `.env`:

```env
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=ca-app-pub-XXXXXXXX~YYYYYYYY
EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID=ca-app-pub-XXXXXXXX/BBBBBBBB
EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID=ca-app-pub-XXXXXXXX/IIIIIIII
EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID=ca-app-pub-XXXXXXXX/RRRRRRRR
```

4. Production builds refuse the Google test App ID (see `app.config.js`).

### 2. RevenueCat + Play Billing ($5 lifetime Premium)

1. https://app.revenuecat.com → create project, add Google Play app
2. Create entitlement `premium`, product `quit_smoking_premium_lifetime` ($5)
3. Attach product to a current offering
4. Put the **public** Android SDK key in `.env`:

```env
EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=goog_xxxxxxxxxxxx
```

Premium removes all ads and unlocks AI coach, unlimited journal, advanced analytics, etc.

### 3. Expected revenue model

| Source | Role |
|--------|------|
| Banner | Steady low eCPM, high volume |
| Interstitial | Higher eCPM at natural completion moments |
| Rewarded | Opt-in, best UX / revenue balance |
| $5 lifetime Premium | High-intent users, removes ads, funds development |

Typical early numbers for a well-rated quit-smoking app:  
**$2–15 eCPM** (varies by country) × daily active users.  
Combine with organic ASO + a few paid UA campaigns (see `USER_ACQUISITION.md`).

---

## Quick verification after this fix

```bat
cd D:\quitsmoking
npx expo start --clear
```

- App must open in Expo Go **without** the RNGoogleMobileAdsModule error.
- Banner slots render nothing in Expo Go (correct).
- After you produce a native build with real AdMob IDs, banners + interstitials appear for free users only.

---

## Production release path

1. Fill real AdMob + RevenueCat keys in `.env`
2. `APP_ENV=production eas build -p android --profile production`
3. Upload AAB to Play Console → Internal testing → Production
4. Complete Data Safety form using `PLAY_STORE_DATA_SAFETY.md`
5. Watch AdMob + RevenueCat dashboards for passive income


# Production monetization setup

## AdMob
1. Create the Android app in Google AdMob using package `com.quitsmoking.coach`.
2. Create a Banner ad unit.
3. Put the real values in the EAS production environment:
   - `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID`
   - `EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID`
4. Configure Google UMP privacy messaging in AdMob.
5. The app uses test ad IDs when the production values are absent. A production EAS build is blocked if the real AdMob App ID is absent.
6. Premium users do not see the banner.
7. Craving/Emergency Mode does not display ads.

## RevenueCat / Google Play Billing
1. Create a RevenueCat project and Android app with package `com.quitsmoking.coach`.
2. In Google Play Console create a one-time in-app product:
   `quit_smoking_premium_lifetime`
3. Connect that Play product to RevenueCat.
4. Create an entitlement named exactly `premium`.
5. Create an offering containing a lifetime package mapped to `quit_smoking_premium_lifetime`.
6. Put the RevenueCat Android public SDK key in EAS as `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`.
7. Test purchases with a Play internal-testing track and RevenueCat before production.
8. Production builds are blocked if the RevenueCat key is missing, preventing the old local test unlock from being shipped as a real payment flow.

## Build
```powershell
npm install
npx expo-doctor
npx tsc --noEmit
eas login
eas init
eas build:configure
eas build --profile development --platform android
eas build --profile production --platform android
```

Real in-app purchases require an Expo development/production build; Expo Go cannot process real native purchases. See RevenueCat's Expo documentation for the required development-build flow.

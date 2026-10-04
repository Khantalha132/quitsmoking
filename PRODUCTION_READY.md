# Quit Smoking Coach — Production Ready Package

## Included
- Expo SDK 57 configuration cleaned for current Expo schema.
- Android package: `com.quitsmoking.coach`.
- iOS bundle identifier: `com.quitsmoking.coach`.
- Removed unsupported top-level `newArchEnabled` and `splash` config fields; splash configuration remains in the Expo splash-screen plugin.
- Removed `SCHEDULE_EXACT_ALARM` from Android permissions.
- Savings Goals save/delete actions with visible buttons, confirmation, and toast feedback.
- Journal save/update/delete actions with visible buttons, confirmation, and toast feedback.
- Dark/light/system theme support across the updated UX.
- Premium screen with a $4.99 lifetime unlock UI and provider abstraction.

## Important billing note
The local premium provider is for development/QA only and is disabled in production. Production builds require the RevenueCat public SDK key for the target store; configure the real non-consumable product `quit_smoking_premium_lifetime`, the `premium` entitlement, and a current offering before release. Purchases are verified by RevenueCat and the store; never grant production entitlements locally.

## Production environment
The production EAS profile sets `APP_ENV=production`. Before building, configure
the target platform's real AdMob App ID, banner/interstitial/rewarded unit IDs,
and RevenueCat public SDK key in its EAS production environment. Production
configuration fails early when any required native monetization value is
missing or still uses Google's test App ID. Android legacy ad-unit variable
names remain supported; iOS requires platform-specific IDs.

Authentication provider values are public client configuration, not secrets.
Email registration is device-local and is not cloud sync. OAuth providers must
be configured in their respective consoles and rebuilt into the native app.

## First run
```powershell
cd D:\quitsmoking
npm install
npx expo-doctor
npx expo start --clear
```

## Before Android production build
```powershell
eas login
eas init
eas build:configure
eas build --profile production --platform android
```

`eas init` creates the real EAS project ID. Do not manually invent one.

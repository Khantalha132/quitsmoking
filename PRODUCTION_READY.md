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
The included premium provider is a local QA provider so the premium flow can be tested without payment credentials. Before publishing paid purchases, replace it with Google Play Billing/App Store billing (or RevenueCat) and configure the real product `quit_smoking_premium_lifetime`. Never ship a local provider that grants paid entitlement without a verified store transaction.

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

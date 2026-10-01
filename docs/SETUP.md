# Setup guide

## Prerequisites

- **Node.js** LTS (20.x or 22.x) and npm  
- **Git**  
- Optional: [EAS CLI](https://docs.expo.dev/eas/) for cloud builds (`npm i -g eas-cli`)  
- Optional: Android Studio only if you need a local emulator (`ANDROID_SETUP.md`)

## Install the app

```bash
cd quitsmoking
npm install
cp .env.example .env
npx expo start --clear
```

Scan the QR code with **Expo Go** (Android/iOS) for UI and offline features.

### What works in Expo Go

| Feature | Expo Go | Native build (EAS) |
|---------|---------|-------------------|
| Onboarding, dashboard, journal, goals | Yes | Yes |
| Craving mode, SQLite | Yes | Yes |
| Local email login, App Lock UI | Yes | Yes |
| AdMob ads | No (safe no-op) | Yes |
| RevenueCat / Play Billing | No (preview unlock in dev only) | Yes |
| Real SMS OTP | Needs backend URL | Needs backend URL |

## EAS Build (recommended for real devices)

```bash
npm i -g eas-cli
eas login
eas build:configure

# Dev client (hot reload + native modules)
eas build -p android --profile development

# QA APK
eas build -p android --profile preview

# Play Store AAB
eas build -p android --profile production
```

After a **development** build is installed:

```bash
npx expo start --dev-client
```

## Auth API (SMS OTP)

```bash
cd backend
cp .env.example .env
# Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID, JWT_SECRET
npm install
npm run dev
```

In app `.env`:

```env
# Android emulator → host machine
EXPO_PUBLIC_AUTH_API_BASE_URL=http://10.0.2.2:8787
# Physical device: http://YOUR_LAN_IP:8787
```

Restart Expo after changing env vars.

## Windows note (local `expo run:android`)

If you see `ANDROID_HOME` / `adb` errors, either install Android Studio and set `ANDROID_HOME`, or use **EAS Build** and skip the local SDK.

## Verify

```bash
npm run typecheck
npm test
```

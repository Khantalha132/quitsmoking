# SETUP AND DEPLOYMENT GUIDE — Quit Smoking Coach

**Version:** 1.0.0 · Expo SDK 58 · Package `com.quitsmoking.coach`

---

## 1. Prerequisites

- Node.js 20+ (22 recommended)
- npm 10+
- Expo CLI / EAS CLI (`npm i -g eas-cli`)
- For local Android: Android Studio + SDK + `ANDROID_HOME`
- For local iOS: Xcode (macOS only)
- Healthy access to `registry.npmjs.org` (or a reliable mirror)

---

## 2. Local development

```bash
cd quitsmoking-main
cp .env.example .env          # optional; leave blank for pure offline UI
npm install
npx expo install --fix        # align Expo-related packages
npx expo start --clear
```

| Mode | Command | What works |
|------|---------|------------|
| Expo Go | `npx expo start` | UI, SQLite, most features. **Not** AdMob / RevenueCat / native Google-Facebook |
| Dev client | `eas build -p android --profile development` then `npx expo start --dev-client` | Full native stack |
| Local native | `npx expo run:android` / `run:ios` | After prebuild |

---

## 3. Environment variables

See `.env.example`. All client values are `EXPO_PUBLIC_*` (visible in the bundle).  
Never put private keys, Twilio auth tokens, LLM API keys, or RevenueCat secret keys in the mobile app.

Production EAS builds should set:

- `APP_ENV=production`
- Real AdMob App IDs + unit IDs
- RevenueCat public SDK keys per platform
- Google / Facebook public client IDs (if used)
- `EXPO_PUBLIC_AUTH_API_BASE_URL` (if OTP backend is used)

---

## 4. Production configuration checklist

1. **AdMob** — Create app + ad units; put IDs in EAS secrets / env.  
2. **RevenueCat** — Product `quit_smoking_premium_lifetime`, entitlement `premium`, public SDK keys.  
3. **Google Sign-In** — OAuth clients + SHA-1 / package name.  
4. **Facebook** (optional) — App ID + client token.  
5. **Twilio Verify backend** (optional) — Deploy `backend/`, set secrets, point mobile base URL.  
6. **Privacy Policy & Data Safety** — Complete with real legal entity; do not invent details.  
7. **App icon / splash** — Already branded; replace assets if a new brand is supplied.

---

## 5. Builds

```bash
# Development client
eas build -p android --profile development

# Internal preview APK
eas build -p android --profile preview

# Store AAB
eas build -p android --profile production
```

`app.config.js` will **throw** on production builds that still contain Google test AdMob IDs or lack a RevenueCat key. This is intentional.

---

## 6. Verification commands (run after clean install)

```bash
npx expo-doctor
npm run typecheck
npm test
npm run test:integration   # if Node version satisfies
```

---

## 7. Offline vs online features

| Works fully offline | Needs configuration / network |
|---------------------|-------------------------------|
| Onboarding, dashboard, timer, savings, milestones | Real AdMob impressions |
| Craving mode, breathing, journal, goals, achievements | Real RevenueCat purchases |
| Local email/password auth | Google / Facebook sign-in |
| App Lock, theme, data export | SMS OTP (Twilio backend) |
| Rule-based Quit Coach | Remote LLM coach endpoint |

---

## 8. Known limitations of this handover package

- Full automated test run was blocked in the audit environment by npm registry instability.  
- Recipient must perform a clean install and the verification commands above before claiming production readiness.  
- Legal / business details for Privacy Policy remain owner responsibility.

---

*For deeper service-specific steps see the existing docs: `GOOGLE_AUTH_SETUP.md`, `AUTH_PRODUCTION_SETUP.md`, `MONETIZATION.md`, `PRODUCTION_BUILD.md`, `ADMOB_SETUP.md`.*

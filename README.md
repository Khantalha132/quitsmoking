# Quit Smoking Coach

Offline-first mobile app that helps people quit smoking with measurable progress, craving support, goals, and optional Premium.

| | |
|---|---|
| **Stack** | Expo SDK 57 · React Native · TypeScript · Expo Router · SQLite |
| **Platforms** | Android (primary) · iOS (supported via EAS) |
| **Monetization** | AdMob (free users) · $4.99 lifetime Premium (RevenueCat + Play Billing) |
| **Auth** | Google / Facebook sign-in · device-local email/password · optional SMS OTP (Twilio Verify backend) |

---

## Why open this app every day?

| Question | What the app shows |
|----------|-------------------|
| Where am I? | Day *N* of your smoke-free journey |
| What have I achieved? | Cigarettes avoided · money saved · streak |
| What’s next? | Next health milestone · active goal |
| What should I do? | Craving help · log · journal · coach |

---

## Features

- **Onboarding** — smoking profile, motivations, quit date, optional account or guest mode
- **Home dashboard** — live smoke-free timer, savings, milestones, daily actions  
- **Craving / emergency mode** — breathing, timer, intensity, “I resisted”  
- **Progress** — streaks, goals (CRUD), achievements, educational health timeline  
- **Journal** — entries with mood and tags  
- **Goals** — smoke-free days, money, cigarettes avoided, custom targets  
- **Notifications** — local reminders (motivation, milestones, savings)  
- **App Lock** — Face ID / fingerprint / PIN + grace period  
- **Privacy overlay** — hides sensitive UI in the app switcher  
- **Premium** — remove ads, unlimited goals, advanced features ($4.99 lifetime)  
- **Ads** — banners + interstitial (free users only; never in craving/login)  

---

## Quick start

```bash
cd quitsmoking
npm install
cp .env.example .env          # optional for Expo Go UI testing
npx expo start --clear
```

| Mode | Command | What works |
|------|---------|------------|
| **Expo Go** | `npx expo start` | UI, SQLite, most features — **not** AdMob / RevenueCat native modules |
| **Dev client** | `eas build -p android --profile development` then `npx expo start --dev-client` | Full native stack |
| **Preview APK** | `eas build -p android --profile preview` | Installable QA build |
| **Store AAB** | `eas build -p android --profile production` | Play Console upload |

See **[docs/SETUP.md](docs/SETUP.md)** and **[PRODUCTION_BUILD.md](PRODUCTION_BUILD.md)**.

---

## Project structure

```
quitsmoking/
├── app/                    # Expo Router screens
│   ├── (onboarding)/       # Welcome → profile → quit date → account
│   ├── (tabs)/             # Home · Progress · Cravings · Journal · Profile
│   ├── auth/phone.tsx      # Twilio OTP UI
│   ├── craving/            # Emergency craving mode
│   ├── log/                # Cigarette, relapse, journal entry
│   └── premium.tsx         # $4.99 lifetime purchase
├── src/
│   ├── components/         # UI, dashboard, ads, craving tools
│   ├── services/
│   │   ├── ads/            # AdMob (Expo Go safe)
│   │   ├── auth/           # Google, Facebook, device-local email, OTP + session
│   │   ├── database/       # SQLite repositories
│   │   ├── subscription/   # RevenueCat / local preview
│   │   └── biometricAuthService.ts
│   ├── theme/              # Light / dark tokens
│   └── utils/              # Money, streak, cigarette math
├── backend/                # Twilio Verify API (secrets server-side only)
├── docs/                   # Curated documentation (start here)
├── eas.json                # EAS Build profiles
└── app.config.js           # Expo config + AdMob plugin
```

---

## Configuration

Copy `.env.example` → `.env`. **Never put Twilio Auth Token or JWT secrets in the mobile app.**

| Variable | Where | Purpose |
|----------|--------|---------|
| `EXPO_PUBLIC_ADMOB_*` | Mobile | AdMob app + unit IDs |
| `EXPO_PUBLIC_REVENUECAT_*_API_KEY` | Mobile | Platform-specific public SDK key for Premium |
| `EXPO_PUBLIC_GOOGLE_*` / `EXPO_PUBLIC_FACEBOOK_*` | Mobile | Optional native sign-in configuration |
| `EXPO_PUBLIC_AUTH_API_BASE_URL` | Mobile | URL of `backend/` auth API |
| `TWILIO_*` / `JWT_SECRET` | **backend/.env only** | SMS OTP |

Full list and platform-specific production requirements:
[docs/CONFIGURATION.md](docs/CONFIGURATION.md).

---

## Documentation map

| Document | Use when |
|----------|----------|
| **[docs/SETUP.md](docs/SETUP.md)** | First install, Expo Go, EAS |
| **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** | How data, auth, monetization fit together |
| **[docs/CONFIGURATION.md](docs/CONFIGURATION.md)** | Environment variables |
| **[docs/USER_JOURNEY.md](docs/USER_JOURNEY.md)** | Product flows end-to-end |
| **[AUTH_PRODUCTION_SETUP.md](AUTH_PRODUCTION_SETUP.md)** | Twilio Verify OTP |
| **[BIOMETRIC_AUTH.md](BIOMETRIC_AUTH.md)** | App Lock, grace period, privacy overlay |
| **[PRODUCTION_BUILD.md](PRODUCTION_BUILD.md)** | EAS Build commands |
| **[RUN_AND_MONETIZE.md](RUN_AND_MONETIZE.md)** | AdMob + RevenueCat checklist |
| **[PRODUCT_STATUS.md](PRODUCT_STATUS.md)** | What’s done vs needs external accounts |
| **[DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)** | Full index of every markdown file |
| **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** | Common failures |

---

## Scripts

```bash
npm start                 # expo start
npm run android           # expo start --android
npm run typecheck         # tsc --noEmit
npm test                  # unit tests
npm run test:integration  # integration tests
```

The integration-test SQLite adapter uses Node's built-in `node:sqlite` and
requires Node.js 22.5 or newer.

Backend (OTP):

```bash
cd backend && cp .env.example .env && npm install && npm run dev
```

---

## Health disclaimer

This app is a **wellness / self-tracking tool**. It does not diagnose, treat, or cure disease and does not replace professional medical care. Health milestones are educational and may not apply to every individual.

---

## License

See `LICENSE` in the repository root.

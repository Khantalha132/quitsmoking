## Documentation

Canonical guides: **README.md**, **docs/SETUP.md**, **docs/ARCHITECTURE.md**, **docs/CONFIGURATION.md**, **docs/USER_JOURNEY.md**, **DOCUMENTATION_INDEX.md**.

# Quit Smoking Coach — Product Status

## A. What changed in this pass

1. **Auth UX**
   - Welcome no longer skips into the app via “I already have an account”.
   - Clear **Get Started** vs **Log In**.
   - Login screen supports **Log In** and **Create Account** with loading/errors.
   - Honest local auth; production OTP path documented (no fake codes).

2. **Goals system**
   - New `user_goals` table (schema v5) + `goalsRepository`.
   - Types: quit completely, smoke-free days, money saved, cigarettes avoided, reduce, custom.
   - Progress → Goals: add / edit / pause / resume / complete / delete with confirm.
   - Progress % and remaining shown; presets for common targets.
   - Free limit: 3 active goals; Premium unlimited.

3. **Home outcome focus**
   - “Day N of your smoke-free journey”
   - Cigarettes avoided + money saved + streak + cravings
   - Next milestone + active goal
   - Today’s actions: craving, log cigarette, journal, coach
   - Premium CTA at $4.99 lifetime

4. **Premium**
   - Price set to **$4.99** one-time lifetime (`quit_smoking_premium_lifetime`).
   - RevenueCat path when key present; local preview only in Expo Go / missing key.
   - Ads hidden for Premium users.

5. **Ads**
   - Expo Go safe (no native require).
   - Banner + interstitial after journal save; no ads in craving/login/onboarding.

6. **Schema**
   - `users.phone`, `user_goals` table, migration from savings_goals.

## B. Fully functional offline / on-device

- Onboarding (smoking profile → motivation → quit date → optional account)
- Dashboard stats (streak, money, cigarettes, milestones)
- Craving mode (breathing, timer, intensity, resist)
- Cigarette / relapse logging
- Journal CRUD
- Goals CRUD + progress
- Achievements + health milestones (educational)
- Local email/password auth + logout
- Theme light/dark
- Notifications scaffolding
- Premium purchase **when** RevenueCat + Play Billing configured on a native build
- Ads **when** AdMob IDs set on a native build

## C. Requires external configuration

| Feature | Service | Config |
|---------|---------|--------|
| Real ads | Google AdMob | App ID + unit IDs in `.env` |
| Real $4.99 purchase | Google Play + RevenueCat | Product + entitlement + public SDK key |
| SMS OTP | Backend + Twilio Verify (or Firebase Auth) | Server secrets; see AUTH_PRODUCTION_SETUP.md |
| Cloud sync | Supabase / Firebase | Optional; app is local-first |
| AI coach (LLM) | Your backend proxy | `EXPO_PUBLIC_QUIT_COACH_ENDPOINT` |

## D. Authentication setup

See **AUTH_PRODUCTION_SETUP.md**.

Today: local email/password on device.  
Production OTP: backend + Twilio Verify; mobile only holds `EXPO_PUBLIC_AUTH_API_BASE_URL`.

## E. Google Play / RevenueCat

1. Play Console → create app `com.quitsmoking.coach`
2. In-app product (managed / non-consumable): `quit_smoking_premium_lifetime` = $4.99
3. RevenueCat → Google Play credentials → entitlement `premium` → attach product
4. `.env`: `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=goog_…`
5. Build with EAS or `expo run:android` (not Expo Go)

## F. AdMob setup

1. AdMob → app with package `com.quitsmoking.coach`
2. Banner + Interstitial (+ optional Rewarded) units
3. `.env`:
   - `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID`
   - `EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID`
   - `EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID`
4. Native build required

## G. Database / backend

- **Default:** SQLite on device (no server required).
- Optional backend only for OTP, cloud sync, or LLM coach.

## H. Commands to run

```bat
cd D:\quitsmoking
rmdir /s /q node_modules
del package-lock.json
npm install
npx expo start --clear
```

Typecheck:

```bat
npx tsc --noEmit
```

## I. Production build steps

```bat
npm install -g eas-cli
eas login
eas build:configure
REM set real AdMob + RevenueCat keys in EAS secrets or .env
eas build -p android --profile production
```

Upload AAB → Play Console → testing → production.  
Complete Data Safety using `PLAY_STORE_DATA_SAFETY.md`.

## J. Final user journey

```
Install
  → Welcome (Get Started | Log In)
  → Smoking profile (cigs/day, pack cost, years)
  → Motivation
  → Quit date
  → Optional Create Account
  → Home: Day N · money saved · cigarettes avoided · next milestone · goal
  → Daily: check progress · resist craving · log · journal
  → Progress: goals · milestones · achievements
  → Optional Premium $4.99 lifetime (Play Billing)
  → Ads removed · advanced features unlocked
  → Long-term smoke-free streak
```

**Primary KPI:** User knows where they are, what they’ve achieved, what’s next, and what to do today — and can measure progress toward becoming smoke-free.

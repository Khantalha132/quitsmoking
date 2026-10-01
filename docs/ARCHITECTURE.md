# Architecture

## Principles

1. **Local-first** — SQLite on device; app works offline without an account.  
2. **Honest integrations** — no fake OTP, no fake payments; external services are optional and documented.  
3. **Native modules isolated** — AdMob / Purchases never required in Expo Go (lazy load + capability checks).  
4. **Secrets server-side** — Twilio and JWT signing keys live only in `backend/`.

## Layers

```
app/ (Expo Router screens)
        │
src/components/     UI building blocks
src/hooks/          React data hooks
src/services/       Business logic + I/O
src/services/database/   SQLite repositories
src/utils/          Pure calculations
backend/            Optional auth API (Twilio Verify)
```

## Data (SQLite)

| Table / area | Responsibility |
|--------------|----------------|
| `users` | Profile, premium flag, phone, auth provider |
| `smoking_profiles` | Cigs/day, pack cost, motivations |
| `quit_plans` | Active quit date |
| `cigarette_logs` / `craving_logs` / `relapses` | Tracking |
| `journal_entries` | Journal |
| `user_goals` | Goals system (schema v5) |
| `achievements` | Badges |
| `notification_settings` | Local notification prefs |
| `key_value_settings` | Theme, onboarding flag, app lock, grace |

Access only through repositories under `src/services/database/`.

## Auth

| Path | Storage | Notes |
|------|---------|--------|
| Guest | Local user row only | Full offline use |
| Email/password | SecureStore credentials + session token | Device-local |
| Phone OTP | Backend Twilio Verify → JWT → SecureStore | Requires `EXPO_PUBLIC_AUTH_API_BASE_URL` |

Session lifecycle: `src/services/auth/sessionService.ts` (expiry, refresh, clear on 401).

## Monetization

```
Free user → AdMob banners / interstitial (native build)
         → optional Premium CTA
Premium  → RevenueCat non-consumable quit_smoking_premium_lifetime ($4.99)
         → isPremium on user → ads hidden, feature gates open
```

## Security & privacy (device)

| Control | Implementation |
|---------|----------------|
| JWT / passwords | `expo-secure-store` (Keychain / Keystore) |
| App Lock | `expo-local-authentication` + grace period |
| App switcher | `PrivacyOverlay` on inactive/background |
| Sensitive actions | Biometric confirm for export / delete |

## Navigation (main)

```
index → onboarding OR tabs
tabs: home | progress | cravings | journal | profile
modals: craving, log/*, coach, premium, auth-login, auth/phone, settings
```

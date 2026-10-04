# Configuration reference

## Mobile app (`.env` in project root)

Variables prefixed `EXPO_PUBLIC_` are embedded in the JavaScript bundle and
visible to app users. Only use public client identifiers/keys here. Never put
Twilio Auth Tokens, JWT signing secrets, OAuth client secrets, RevenueCat
secret keys, or model-provider API keys in the mobile app.

```env
# AdMob (use Google test IDs only in development; configure real units for release)
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=
EXPO_PUBLIC_ADMOB_IOS_APP_ID=
EXPO_PUBLIC_ADMOB_ANDROID_BANNER_UNIT_ID=
EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_UNIT_ID=
EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_UNIT_ID=
EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID=
EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_UNIT_ID=
EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID=

# Android compatibility aliases; prefer platform-specific Android variables
EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID=
EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID=
EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID=

# RevenueCat public SDK key (Play / App Store products configured in RC dashboard)
EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=

# Auth API base URL (no trailing slash)
EXPO_PUBLIC_AUTH_API_BASE_URL=

# Optional AI coach HTTP endpoint (your backend; no LLM keys in the app)
EXPO_PUBLIC_QUIT_COACH_ENDPOINT=
```

The app can run offline with blank values during development. `APP_ENV` is set
per EAS profile (`development` | `preview` | `production`) in `eas.json`.
Production builds validate the selected platform's real AdMob app ID, all
three ad-unit IDs, and RevenueCat public SDK key in `app.config.js`. Android
and iOS use separate RevenueCat keys and AdMob IDs; the build selects the key
for `EAS_BUILD_PLATFORM`. The old unsuffixed AdMob unit variables remain
supported as Android aliases only.

Google/Facebook sign-in works only after each provider's native app settings
are configured. Email credentials are device-local; they are not a cloud
account or cross-device sync. The Firebase/Supabase variables in
`.env.example` are reserved placeholders and are not consumed by the app.

## Backend (`backend/.env`)

```env
PORT=8787
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SERVICE_SID=
JWT_SECRET=
JWT_EXPIRES_IN=30d
CORS_ORIGINS=*
NODE_ENV=development
```

See `backend/README.md` and `AUTH_PRODUCTION_SETUP.md`.

## EAS secrets

Prefer storing production public client values in the EAS environment assigned
to the matching build profile so CI/cloud builds receive them:

```bash
eas env:create --name EXPO_PUBLIC_ADMOB_ANDROID_APP_ID --value "ca-app-pub-..." --environment production
```

AdMob IDs, RevenueCat public SDK keys, and OAuth client IDs are intended for
client configuration; protecting them does not replace provider-side security
or store-console setup. Do not upload service-account keys or private secrets
as `EXPO_PUBLIC_` variables.

## Package identity

- Android package / iOS bundle: `com.quitsmoking.coach` (`app.config.js`)  
- Change only with a coordinated Play Console / AdMob / RevenueCat update.

# Configuration reference

## Mobile app (`.env` in project root)

All client variables use the `EXPO_PUBLIC_` prefix (embedded in the JS bundle).  
**Do not** put Twilio Auth Token, JWT signing secrets, or private API keys here.

```env
# AdMob (use Google test IDs until you create real units)
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=
EXPO_PUBLIC_ADMOB_IOS_APP_ID=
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

`APP_ENV` is set per EAS profile (`development` | `preview` | `production`) in `eas.json`.  
Production builds **fail** if AdMob still uses the public Google test App ID or RevenueCat is empty (`app.config.js`).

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

Prefer storing production public keys as EAS secrets so CI/cloud builds pick them up:

```bash
eas secret:create --name EXPO_PUBLIC_ADMOB_ANDROID_APP_ID --value "ca-app-pub-..."
```

## Package identity

- Android package / iOS bundle: `com.quitsmoking.coach` (`app.config.js`)  
- Change only with a coordinated Play Console / AdMob / RevenueCat update.

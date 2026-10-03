# Production audit report — Quit Smoking Coach

**Package:** `com.quitsmoking.coach`  
**Version:** 1.0.0 (versionCode 1)  
**Auth:** Google Sign-In only  
**Billing:** Google Play via RevenueCat · product `quit_smoking_premium_lifetime`  
**Ads:** AdMob · free users only  

---

## Authentication

### What changed
- Removed product-facing email/password and SMS OTP login.
- Added `src/services/auth/googleAuthService.ts` using `@react-native-google-signin/google-signin`.
- Account step and Log in screen: **Continue with Google** only.
- Cancel/failure: error message + retry; no automatic entry to Home.
- Session: Google ID token in SecureStore; `authProvider: "google"`.

### Google Cloud configuration required
See **GOOGLE_AUTH_SETUP.md**.

| Item | Status |
|------|--------|
| Code path | Implemented |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | **You must set** |
| Android OAuth client + SHA-1 | **You must create** |
| OAuth consent screen | **You must configure** |
| Works in Expo Go | **No** — needs EAS build |

### What remains
1. Create OAuth clients and set env / EAS secrets.  
2. `eas build` so the native module is linked.  
3. Add test users if consent screen is in Testing.

---

## Payments

### Product
| Field | Value |
|-------|--------|
| Product ID | `quit_smoking_premium_lifetime` |
| Type | One-time / non-consumable / lifetime |
| Entitlement | `premium` (RevenueCat) |
| UI price | From `product.priceString` (Play-localized), not hard-coded PKR/USD |

### Flow
Buy Premium → RevenueCat `purchasePackage` → Google Play UI → entitlement `premium` → `user.isPremium` → ads off.

Restore Purchases → `Purchases.restorePurchases()` → same entitlement check.

### Local preview
Only when RevenueCat key is **missing** or app is **Expo Go**, and **not** `APP_ENV=production`. Production builds **block** fake unlock.

### What you must configure
1. Play Console → One-time product `quit_smoking_premium_lifetime` (~$4.99 base; Play localizes).  
2. RevenueCat project → Google Play service account → product + entitlement `premium` → current offering.  
3. `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY` in `.env` / EAS secrets.

---

## Ads
- Free users: banners/interstitial (native builds).  
- Premium: no ads.  
- Never on login, onboarding, premium, craving mode.  
- Expo Go: no-op (platform stubs).  
- Production: real AdMob IDs required (`app.config.js` guard).

---

## UI — action visibility
- `Button` uses theme tokens only (`primary` / `onPrimary` / `textPrimary` / `surface` / `border`).  
- Secondary: surface + border + primary text (readable in dark mode).  
- Ghost: primary-colored label.  
- minHeight 52, loading/disabled states.  
- Onboarding footers: Next / Back / Continue with Google always in footer bar.

---

## Global support
- Premium price: store `priceString` (locale/currency from Play).  
- Dates: `toLocaleDateString()` / locale-aware helpers where used.  
- No assumed country for billing.  
- Package ID stable: `com.quitsmoking.coach`.

---

## Google Play remaining checklist
- [ ] Privacy policy URL hosted  
- [ ] Account deletion path tested  
- [ ] Data safety form  
- [ ] Store listing + screenshots  
- [ ] Signing (EAS or Play App Signing)  
- [ ] Google Sign-In SHA-1 matches Play signing key  
- [ ] Closed testing track with real purchase  
- [ ] `versionCode` increment per release (`eas.json` autoIncrement on production)

---

## Exact test checklist
1. Fresh install (preview/production APK)  
2. Get started → full onboarding → Continue with Google  
3. Cancel Google → error, stay on account screen  
4. Complete Google → Home dashboard  
5. Log out → Log in with Google → Home (onboarding not repeated)  
6. Create / edit / pause / complete / delete goal  
7. Journal create / edit / delete  
8. Log cigarette / craving  
9. Craving mode — no ads  
10. Premium screen shows **localized** price when RC configured  
11. Buy Premium → Play sheet → success → Premium active  
12. Ads gone after Premium  
13. Restore purchases  
14. Reinstall / new device → Google login → Restore Premium  
15. Dark mode + light mode: all primary actions readable  
16. Android back on modals  
17. Offline: local tracking still works; purchase shows network error  
18. Small and large screens  

---

## Commands
```bash
cd quitsmoking
npm install
npx expo install @react-native-google-signin/google-signin
# set .env: GOOGLE_WEB_CLIENT_ID, REVENUECAT, ADMOB
npx tsc --noEmit
eas build -p android --profile preview
eas build -p android --profile production
```

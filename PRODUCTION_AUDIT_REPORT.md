# Production audit report — Quit Smoking Coach

**Package:** `com.quitsmoking.coach`  
**Version:** 1.0.0 (versionCode 1)  
**Auth:** Google / Facebook · device-local email/password · optional Twilio Verify OTP
**Billing:** Google Play / App Store via RevenueCat · product `quit_smoking_premium_lifetime`
**Ads:** AdMob · free users only  

---

## Authentication

### Implemented providers
- Google and Facebook native sign-in, device-local email/password, and optional Twilio Verify OTP.
- Onboarding offers account sign-in or **Continue without an account**.
- Sign-in cancellation/failure stays on the current screen with a visible retry path.
- OAuth tokens and local credentials use SecureStore.
- Authentication does not currently enable cloud sync; quit data stays on-device.

### Provider configuration required
See **GOOGLE_AUTH_SETUP.md**, **AUTH_SOCIAL_SETUP.md**, and **AUTH_PRODUCTION_SETUP.md**.

| Item | Status |
|------|--------|
| Google Sign-In code path | Implemented |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | **You must set** |
| Platform OAuth clients and signing fingerprints | **You must configure for each released platform** |
| Facebook App ID + client token | **Required only if offering Facebook login** |
| Twilio Verify backend | **Optional; required only for phone OTP** |
| Works in Expo Go | **No** — needs EAS build |

### What remains
1. Configure the providers you intend to offer and add their public client values to EAS.
2. Build native EAS binaries; Google/Facebook sign-in is unavailable in Expo Go.
3. Add test users if the Google consent screen is in Testing.

---

## Payments

### Product
| Field | Value |
|-------|--------|
| Product ID | `quit_smoking_premium_lifetime` |
| Type | One-time / non-consumable / lifetime |
| Entitlement | `premium` (RevenueCat) |
| UI price | From `product.priceString` (store-localized), not hard-coded currency |

### Flow
Buy Premium → RevenueCat `purchasePackage` → store UI → entitlement `premium` → `user.isPremium` → ads off.

Restore Purchases → `Purchases.restorePurchases()` → same entitlement check.

### Local preview
Only for development/preview or Expo Go. Expo config carries `APP_ENV=production` into the app; the local provider cannot grant or restore Premium in production.

### What you must configure
1. Configure the one-time product `quit_smoking_premium_lifetime` in the relevant store (~$4.99 base; store localizes).
2. RevenueCat project → platform store credentials → product + entitlement `premium` → current offering.
3. Set `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY` and/or `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY` for each release target.

---

## Ads
- Free users: banners/interstitial (native builds).  
- Premium: no ads.  
- Never on login, onboarding, premium, craving mode.  
- Expo Go: no-op (platform stubs).  
- Production: real platform AdMob App ID and banner/interstitial/rewarded unit IDs required; Google test IDs are rejected by `app.config.js`.

---

## UI — action visibility
- `Button` uses theme tokens only (`primary` / `onPrimary` / `textPrimary` / `surface` / `border`).  
- Secondary: surface + border + primary text (readable in dark mode).  
- Ghost: primary-colored label.  
- minHeight 52, loading/disabled states.  
- Onboarding offers account providers or guest completion; Next / Back actions remain in the footer.

---

## Global support
- Premium price: store `priceString` (locale/currency from the active store).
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
2. Get started → full onboarding → continue as guest or choose an account provider
3. Cancel OAuth sign-in → error, stay on account screen
4. Complete onboarding → Home dashboard
5. Sign out → sign in again → Home (onboarding not repeated)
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

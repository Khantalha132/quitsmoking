# BUG FIX REPORT — Quit Smoking Coach

**Date:** 2026-12-03  
**Scope:** Code-level fixes applied during this audit pass + known residual issues.

---

## Fixed in this pass

| ID | Issue | Resolution |
|----|-------|------------|
| B-01 | Button primary / danger colors hard-coded (`#059669`, `#E11D48`) | Updated `src/components/ui/Button.tsx` to use theme tokens (`colors.primary`, `colors.onPrimary`, `colors.danger`) so light and dark modes stay consistent. |
| B-02 | Home loading state was a single plain sentence | Replaced with a centered, hierarchical loading view that explains what is being calculated. |
| B-03 | Crisis-language patterns incomplete relative to prompt | Added explicit patterns for “I feel suicidal”, “I might hurt myself”, “I want to end my life” in `quitCoachService.ts`. Existing crisis reply path already directs users to professional help. |

---

## Previously addressed (confirmed present in source)

| Issue | Status |
|-------|--------|
| Expo Go crash on `react-native-google-mobile-ads` | Guarded: no `require` when `Constants.appOwnership === "expo"`. |
| RevenueCat require in Expo Go | Same pattern in `subscriptionService`. |
| Plaintext password storage | Not present; salted hash via SecureStore. |
| Production build using test AdMob / missing RevenueCat key | `app.config.js` throws in production profile. |
| Stack overflow on `expo-router` forward.png asset | Historical report; current tree is SDK 58. Re-verification required after clean install. |

---

## Open / Unverified (environment blocked)

| ID | Issue | Reason blocked |
|----|-------|----------------|
| B-10 | Maximum call stack size exceeded (asset registry) | Could not run Metro / Expo start successfully due to incomplete `node_modules` (npm registry 502s). |
| B-11 | Full TypeScript clean compile | `react-native` types missing after partial install; component definitions themselves are correct. |
| B-12 | All interactive flows (navigation, forms, DB CRUD, timers) | No device / emulator; no successful `npx expo start`. |
| B-13 | Notification scheduling & permission edge cases | Runtime only. |
| B-14 | Data export completeness & reset correctness | Needs runtime assertion. |
| B-15 | Back-button / deep-link behavior | Runtime only. |

---

## Recommendations for the recipient

1. On a machine with healthy npm registry access:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npx expo install --fix
   npx expo-doctor
   npm run typecheck
   npm test
   ```
2. Reproduce the historical stack-overflow with a clean cache (`npx expo start --clear`).
3. Run Maestro e2e flows against a development build (not Expo Go) once the app ID in the YAML matches `com.quitsmoking.coach`.

No features were removed to hide bugs. All changes preserve existing behavior while improving consistency and safety language coverage.

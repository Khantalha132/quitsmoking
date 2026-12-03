# QA TEST REPORT — Quit Smoking Coach

**Date:** 2026-12-03  
**Environment:** Audit sandbox (Linux, intermittent npm registry, no device/emulator)

---

## Execution Summary

| Suite | Attempted | Result |
|-------|-----------|--------|
| `npm install` | Yes | Partial success; later 502s left `react-native` incomplete |
| `npx tsc --noEmit` | Yes | Failed to resolve modules because of incomplete install |
| `npm test` (unit) | No | Blocked by missing dependencies |
| Integration tests | No | Blocked |
| Expo Doctor / `expo install --fix` | No | Blocked |
| Manual runtime / Expo Go | No | No Metro start possible |
| Maestro e2e | No | No device |

**Conclusion:** Automated and interactive tests could not be executed in this environment. The report below records static review findings and the exact blockers. Do not interpret “not executed” as “passed”.

---

## Static / Code Review Coverage

| Area | Observation |
|------|-------------|
| Onboarding flow structure | Screens and finalize logic present |
| Auth screens | Login + phone OTP UI present; local email path hashes passwords |
| Dashboard calculations | Driven by `useDashboardStats` + repositories — no obvious hardcoded production values |
| Craving mode | Full-screen route with breathing / timer components |
| Journal / Goals / Achievements | Repositories + screens exist |
| Navigation | Expo Router Stack + Tabs; modal presentations for craving / logs |
| Error handling | Try/catch and typed error classes in auth / DB paths |
| Ads / Purchases | Expo-Go safe guards |
| Crisis detection | Expanded this pass |

---

## Test Cases Recommended for Recipient

1. Fresh install → onboarding → guest or account → dashboard shows non-zero / zero correctly based on quit date.  
2. Log cigarette / relapse → streak and money recalculate.  
3. Craving mode → timer, intensity, “I resisted”.  
4. Journal create / edit / delete.  
5. Goals create / complete / progress % correct.  
6. Settings → export data → valid JSON/CSV.  
7. Settings → reset / delete account → data gone after restart.  
8. Theme switch light/dark.  
9. App Lock enable → background → foreground prompts.  
10. Premium purchase path on real device (RevenueCat configured).  
11. Free user sees ads; Premium user does not.  
12. Coach: send crisis phrase → crisis reply only.  
13. Offline airplane mode: core features still usable.  

---

## Known Residual Risks

- Historical max-call-stack asset error must be re-checked after clean SDK 58 install.  
- Maestro YAML may still reference an old application ID.  
- Backend rate limiting / JWT validation must be verified separately when the Express server is deployed.

---

*This report honestly states that tests were not run. A follow-up QA pass on a developer machine with full install is required before production claim.*

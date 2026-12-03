# INITIAL PROJECT AUDIT — Quit Smoking Coach

**Audit date:** 2026-12-03  
**Source:** Extracted from supplied `quitsmoking-main (1).zip`  
**Auditor role:** Senior Software Architect / Expo Engineer / Security & QA  

This report is based on direct inspection of the repository. No assumptions are made about runtime behavior that was not verified in this environment.

---

## 1. Executive Summary

The delivered codebase is a mature, offline-first Expo (SDK 58) React Native application for smoking cessation. It already includes:

- File-based Expo Router navigation
- Local SQLite persistence with migrations
- Design-token theme system (light/dark)
- Dashboard with live smoke-free timer, savings, milestones, goals
- Craving emergency mode with breathing
- Journal, goals, achievements, health timeline
- Local email/password auth (hashed in SecureStore)
- Google / Facebook sign-in scaffolding
- Optional Twilio OTP backend
- RevenueCat Premium ($4.99 lifetime) + AdMob (Expo-Go safe)
- Rule-based Quit Coach with crisis-language detection
- App Lock (biometrics) + privacy overlay
- Data export / reset
- Extensive markdown documentation (~50 files)

**Overall maturity:** Production-oriented scaffolding with many features already implemented and documented. Remaining work is primarily polish, verification under full native builds, configuration of external services, and residual TypeScript / dependency hygiene.

**Critical environment note:** Full `npm install` in this audit environment was partially blocked by intermittent 502 errors from the npm registry mirror. Consequently:

- `react-native` package was missing after the first install attempt.
- `tsc --noEmit` could not fully resolve modules.
- Unit/integration tests and `expo-doctor` / `npx expo install --fix` could not be executed to completion.
- No device / emulator was available for runtime smoke tests.

Code-level findings below remain valid. Runtime claims are marked **UNVERIFIED** where execution was blocked.

---

## 2. Technology Stack (as shipped)

| Layer | Version / Choice | Notes |
|-------|------------------|-------|
| Expo SDK | `~58.0.21` | Confirmed in `package.json` |
| React | `19.3.0` | |
| React Native | `0.88.1` (declared) | Install incomplete in audit env |
| Expo Router | `~58.0.28` | File-based, typed routes enabled |
| TypeScript | `~6.0.3` (strict) | |
| Styling | NativeWind 4 + custom token theme | `src/theme/tokens.ts` |
| Database | `expo-sqlite` ~58 | WAL mode, versioned migrations (SCHEMA_VERSION = 5) |
| Secure storage | `expo-secure-store` | Used for tokens & password hashes |
| Icons | `lucide-react-native` | Professional icon set |
| Charts | Custom SVG (`ProgressRing`, `BarChart`) | |
| Ads | `react-native-google-mobile-ads` | Guarded for Expo Go |
| Subscriptions | `react-native-purchases` 10.10.2 | Guarded for Expo Go |
| Social | Google Sign-In + Facebook SDK | Config-driven plugins |

**Previous audit documents** in the repo still reference Expo SDK 57. The current `package.json` and `app.config.js` have been moved to SDK 58. Those older docs are historical.

---

## 3. Project Structure Inventory

```
quitsmoking-main/
├── app/                     # Expo Router screens
│   ├── (onboarding)/        # welcome, smoking-info, motivation, quit-date, account
│   ├── (tabs)/              # home, progress, cravings, journal, profile
│   ├── auth/                # login, phone
│   ├── craving/             # emergency craving mode
│   ├── coach/               # AI / rule-based coach
│   ├── log/                 # cigarette, relapse, journal-entry
│   ├── settings/            # settings hub
│   ├── premium.tsx
│   ├── auth-login.tsx
│   ├── index.tsx
│   └── _layout.tsx
├── src/
│   ├── components/          # ui, dashboard, charts, craving, ads
│   ├── services/            # database, auth, ads, subscription, ai, notifications, export…
│   ├── hooks/               # useCurrentUser, useDashboardStats, useOnboardingStatus
│   ├── theme/               # tokens + ThemeProvider
│   ├── constants/           # achievements, healthMilestones, content, quitLevels
│   ├── utils/               # calculations (money, cigarettes, streaks, dates…)
│   ├── types/
│   └── features/onboarding/
├── backend/                 # Optional Express + Twilio Verify
├── tests/                   # unit, integration, e2e (Maestro)
├── assets/                  # icon, splash, adaptive icons
├── privacy-policy/
├── docs/ (various *.md)
└── configuration files (app.config.js, babel, metro, tailwind, jest…)
```

**Screens present (all redesign candidates):**

- Splash / entry (`app/index.tsx`)
- Onboarding flow (5 screens)
- Auth (login + phone)
- Home / Dashboard
- Progress
- Cravings list
- Journal
- Profile
- Settings
- Premium
- Craving emergency modal
- Log cigarette / relapse / journal entry
- Quit Coach

---

## 4. Feature Inventory & Integration Status

| Feature | Status | Notes |
|---------|--------|-------|
| Onboarding (profile → motivation → quit date → account/guest) | Implemented | Local SQLite |
| Live smoke-free timer | Implemented | Based on quit plan start |
| Money saved / cigarettes avoided | Implemented | Calculated from profile + logs |
| Health milestones | Implemented | Educational timeline |
| Craving emergency mode + breathing | Implemented | Full-screen modal |
| Journal CRUD | Implemented | Mood + tags |
| Goals CRUD + progress | Implemented | |
| Achievements | Implemented | Seeded |
| Quit Coach (rule-based + optional remote) | Implemented | Crisis patterns present |
| Local email/password auth | Implemented | Salted hash via SecureStore |
| Google / Facebook sign-in | Code present | Requires client IDs + native build |
| SMS OTP (Twilio) | Backend + client scaffolding | Requires backend secrets |
| Notifications | Scaffolding | Local scheduling |
| App Lock + biometrics | Implemented | |
| Privacy overlay (app switcher) | Implemented | |
| Premium ($4.99 lifetime) | Implemented | RevenueCat; local preview only in Expo Go |
| AdMob banners + interstitial | Implemented | Expo-Go safe guards |
| Data export | Implemented | |
| Data reset / delete | Present | Verify thoroughly |
| Dark / light theme | Implemented | Automatic + manual |
| Offline-first | Core design | All primary features work offline |

**Hardcoded sample values:** Dashboard and calculations pull from repositories / hooks. No obvious production screens using fake static numbers were found in the inspected home / progress paths. (Still requires runtime verification.)

---

## 5. Known / Reported Issues from Prompt & Prior Docs

1. **Maximum call stack size exceeded** involving `expo-router/assets/forward.png` → `react-native/asset-registry`  
   - Likely caused by an older Expo Router / Metro asset resolution loop or duplicated asset registration. Current tree is on SDK 58; the symptom should be re-tested after a clean install + `npx expo start --clear`.  
   - **Status in this audit:** Code path not exercised; treat as **needs re-verification**.

2. **Expo SDK 57 vs 58 / Expo Go mismatch**  
   - Codebase is already on SDK 58. Recommendation: stay on 58 and use a matching Expo Go / development build. Do not downgrade.

3. **Dynamic `app.config.js` + `expo-sharing` plugin**  
   - `expo-sharing` is listed in the plugins array. Config is conditional for Facebook and production AdMob/RevenueCat validation. Looks intentional and correct.

4. **Plaintext password storage**  
   - **Not present.** `emailAuthService` + `secureStore` store a salted hash. Good.

5. **Token treated as verified auth**  
   - Local session tokens are simple strings (`local-session-…`). OAuth paths exist. Review of `sessionService` needed to ensure non-empty token is not blindly trusted without provider checks.

6. **Crisis language in AI Coach**  
   - Patterns already cover suicide / self-harm / “want to die” etc. Responses direct users to professional help. Acceptable baseline; can be expanded.

---

## 6. Architecture Assessment

**Strengths**
- Clear separation: screens → hooks → services → repositories → SQLite
- Local-first design with optional remote features
- Guarded native modules (Ads / Purchases) so Expo Go does not crash
- Design tokens and reusable UI primitives (`Screen`, `Card`, `Button`, `Text`, `StatCard`…)
- Migration system with `user_version`
- Extensive documentation for production setup

**Weaknesses / Risks**
- Incomplete dependency install in constrained environments
- Some older audit markdown still references SDK 57 (documentation drift)
- Backend has no lockfile
- TypeScript errors surface when types are incomplete (children props on Card/Text were reported by tsc when RN types missing — the component definitions themselves correctly accept children)
- E2E Maestro flows reference a possibly outdated app ID
- No automated CI configuration visible in the archive

---

## 7. Security Snapshot (high level)

- Passwords: hashed, SecureStore  
- Tokens: SecureStore  
- No secrets committed (`.env.example` uses placeholders only)  
- Production builds block test AdMob / missing RevenueCat keys via `app.config.js` throws  
- AI Coach has crisis detection and disclaimers  
- Privacy policy requirements documents exist; actual policy page needs owner confirmation of legal entity details  

Detailed remediation tracked in `SECURITY_REMEDIATION_REPORT.md` (to be produced).

---

## 8. UI / UX Current State

- Theme: Emerald / teal primary on slate neutrals (light) and deep green-tinted dark mode.  
- Consistent use of `Card`, `StatCard`, progress rings, Lucide icons.  
- Dashboard already shows time smoke-free, stats, next milestone, goals, motivation, craving CTA.  
- Professional direction is already close to the requested “premium health & wellness SaaS” aesthetic.  
- Opportunities: tighter visual hierarchy on Home, more refined empty/loading states, consistent button sizing, reduced visual noise on Progress, stronger craving primary action, refined onboarding chrome.

---

## 9. Testing Status

- Unit tests: 9 suites under `tests/unit/` (calculations, achievements, etc.)  
- Integration tests present  
- E2E Maestro YAML present  
- **None executed in this audit environment** because of incomplete `node_modules` and missing runtime.  
- Results will be recorded in `QA_TEST_REPORT.md` after any successful runs.

---

## 10. Immediate Next Steps (implementation order)

1. Ensure clean, complete dependency install (`npx expo install --fix` after registry is healthy).  
2. Resolve any residual TypeScript issues once types resolve.  
3. Re-verify the historical stack-overflow asset error.  
4. Targeted UI polish on dashboard, craving entry points, onboarding, settings.  
5. Harden session validation and any remaining auth edge cases.  
6. Expand crisis phrases if gaps found.  
7. Produce final reports + clean source ZIP excluding `node_modules` and secrets.  

---

## 11. Blockers for Full Closure

| Blocker | Impact |
|---------|--------|
| Intermittent npm registry 502 | Prevents complete `node_modules`, `tsc`, tests, expo-doctor |
| No Android/iOS device or emulator | Cannot verify native modules, permissions, AdMob, RevenueCat, biometrics |
| Missing real AdMob / RevenueCat / OAuth / Twilio credentials | Cannot exercise production paths; expected for a source handover |
| Owner legal entity details for Privacy Policy | Cannot invent company name / contact |

All code-side improvements that do not depend on the above will be implemented and documented.

---

*End of Initial Project Audit*

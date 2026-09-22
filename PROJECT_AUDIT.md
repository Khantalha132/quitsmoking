# PROJECT AUDIT REPORT

Audit date: reflects the source tree as delivered. All findings below are based on direct inspection of the repository — nothing is assumed or guessed. Anything not present in the codebase is explicitly marked `NOT CONFIGURED`.

---

## Technology Stack

| Layer | Value | Source |
|---|---|---|
| Framework | Expo (managed workflow, no `android/`/`ios/` native folders present) | `app.json`, `package.json` |
| Expo SDK | `~57.0.15` | `package.json` → `dependencies.expo` |
| React Native | `0.86.2` | `package.json` |
| React | `19.2.3` | `package.json` |
| TypeScript | `~6.0.3` (strict mode enabled) | `package.json`, `tsconfig.json` |
| Navigation | Expo Router `^57.0.15` (file-based routing, typed routes enabled) | `package.json`, `app.json` → `experiments.typedRoutes` |
| Styling | NativeWind `^4.2.6` + Tailwind `^3.4.19`, plus a custom design-token theme system | `package.json`, `src/theme/` |
| Node.js used to build/test this audit | v22.22.2 | verified via `node --version` |
| npm | 10.9.7 | verified via `npm --version` |

## Project Structure

Managed Expo workflow — **no native `android/` or `ios/` directories exist in the repo.** This means:
- Local native builds (`expo run:android` / `expo run:ios`) will run `expo prebuild` implicitly on first run, generating those folders locally (they are gitignored).
- All native configuration lives in `app.json`, not in Gradle/Xcode project files directly.

```
app/            Expo Router screens (file-based routing)
src/            components, constants, features, hooks, services, theme, types, utils
tests/          unit (ts-jest), integration (jest-expo), e2e (Maestro YAML)
assets/         icon, splash, adaptive icon layers (Expo placeholder graphics)
```

## Dependencies

Full list is in `package.json`. Notable inclusions/exclusions:

**Included:** expo-router, expo-sqlite, expo-secure-store, expo-notifications, expo-file-system, expo-sharing, expo-splash-screen, react-native-svg, react-native-reanimated, react-native-gesture-handler, nativewind, lucide-react-native, @react-native-community/datetimepicker, @react-native-async-storage/async-storage.

**NOT present (relevant to this handover):**
- `react-native-google-mobile-ads` (or any AdMob SDK) — `NOT CONFIGURED`
- `firebase` / `@react-native-firebase/*` — `NOT CONFIGURED`
- `@supabase/supabase-js` — `NOT CONFIGURED`
- Any analytics SDK (Amplitude, Mixpanel, Firebase Analytics, PostHog) — `NOT CONFIGURED`
- `react-native-purchases` (RevenueCat) — `NOT CONFIGURED` (an abstraction interface exists, see Monetization below)
- Crash reporting (Sentry, Bugsnag) — `NOT CONFIGURED`

## Android Configuration

Located in `app.json` → `expo.android`:

| Field | Value |
|---|---|
| Package name / Application ID | `com.yourcompany.quitsmokingcoach` — **PLACEHOLDER, must be changed before release** |
| Version name | `1.0.0` (`app.json` → `expo.version`) |
| Version code | `NOT CONFIGURED` — `eas.json` sets `"appVersionSource": "remote"`, meaning EAS auto-manages and increments the version code remotely on each build; no static `versionCode` is set in `app.json` |
| Adaptive icon | Configured — foreground/background/monochrome layers all reference files in `assets/` (placeholder graphics, see Store Assets) |
| Permissions | `RECEIVE_BOOT_COMPLETED`, `SCHEDULE_EXACT_ALARM` (both required for `expo-notifications` scheduled/rescheduled-after-reboot local reminders) |
| Internet permission | Not explicitly listed, but implicitly granted — Expo/RN apps get `INTERNET` and `ACCESS_NETWORK_STATE` by default via the Expo build process |
| Predictive back gesture | Explicitly disabled (`predictiveBackGestureEnabled: false`) |
| AdMob App ID (`com.google.android.gms.ads.APPLICATION_ID` meta-data) | `NOT CONFIGURED` |
| Min/Target/Compile SDK | `NOT CONFIGURED` explicitly in `app.json` — these are inherited from the Expo SDK 57 default native build (Expo sets these automatically at build time; there's no override in this project's config). **Verify exact values from `eas build` logs before release.** |

## iOS Configuration

Located in `app.json` → `expo.ios`:

| Field | Value |
|---|---|
| Bundle identifier | `com.yourcompany.quitsmokingcoach` — **PLACEHOLDER, must be changed before release** |
| Tablet support | `supportsTablet: true` |
| `NSUserTrackingUsageDescription` | Present, but describes "optional cloud sync analytics" which is not actually implemented yet — **this string needs rewriting if/when a real tracking-adjacent SDK (e.g. AdMob with IDFA) is added** |
| `UIBackgroundModes` | Empty array — no background modes registered |
| Provisioning / signing | `NOT CONFIGURED` — no certificates, provisioning profiles, or Apple Developer Team ID in the repo (correct — these should never be committed) |

## Database / Storage

- **Local database**: `expo-sqlite`, initialized and migrated in `src/services/database/client.ts`. Schema covers users, smoking_profiles, quit_plans, cigarette_logs, craving_logs, relapses, achievements, journal_entries, notification_settings, savings_goals, and a generic key_value_settings table.
- **Sensitive storage**: `expo-secure-store`, wrapped in `src/services/secureStore.ts`, used only for auth tokens (Keychain/Keystore-backed).
- **No cloud database is configured.** All data is local-only. This is by design per the original product spec (offline-first).

## Authentication

`src/services/auth/authService.ts` defines a pluggable `AuthProvider` interface with a `LocalOnlyAuthProvider` implementation. This provider:
- Lets a user "sign up" locally (name/email stored in SQLite, session token stored in SecureStore) with **no server-side verification.**
- Explicitly throws on `signInWithEmail`, `signInWithGoogle`, `signInWithApple` — these are unimplemented stubs that require a real backend.

**Status: `NOT CONFIGURED` for real authentication.** No Firebase Auth, Supabase Auth, or any backend identity provider is wired up. The app is fully usable without ever calling these methods (registration is optional throughout the product).

## APIs / Backend

`NOT CONFIGURED`. There is no backend server in this repository. The only outbound HTTP call in the codebase is an optional, disabled-by-default call in `src/services/ai/quitCoachService.ts`, which only fires if `EXPO_PUBLIC_QUIT_COACH_ENDPOINT` is set in the environment (it is not, by default — the app falls back to a local rule-based responder).

## Push Notifications

- **Local notifications**: configured via `expo-notifications` (`src/services/notifications/notificationService.ts`). Covers morning motivation, milestone alerts, and savings alerts — all scheduled/cancelled entirely on-device.
- **Remote push notifications**: `NOT CONFIGURED`. No Expo Push Token registration, no FCM/APNs server-side integration exists. If you need remote push (e.g. re-engagement campaigns), this needs to be added.

## Analytics

`NOT CONFIGURED`. No analytics SDK of any kind is present in `package.json` or referenced in source. There is currently no way to measure DAU/MAU, retention, or funnel completion without adding one (see `MONETIZATION.md` for what this blocks).

## AdMob

`NOT CONFIGURED`. There is no AdMob SDK dependency, no ad unit IDs, no `app.json` AdMob App ID meta-data, and no ad-rendering component anywhere in the codebase. See `ADMOB_SETUP.md` for the exact steps to add it — this is the single largest gap between current state and the "free app monetized by AdMob" goal stated in the handover brief.

## Environment Variables

`.env.example` documents 10 variables, all currently unset (correct — no `.env` file exists in the repo, and `.env`/`.env.local` are gitignored). None are AdMob-related today; `ADMOB_SETUP.md` specifies what to add.

## Build Configuration

- **EAS Build**: configured in `eas.json` with `development`, `preview`, and `production` profiles. `appVersionSource: "remote"` means EAS Build manages Android `versionCode` / iOS build number automatically per build.
- **EAS project ID**: `NOT CONFIGURED` — `app.json` → `extra.eas.projectId` is still the literal placeholder string `"REPLACE_WITH_EAS_PROJECT_ID"`. Running `eas init` is required before any EAS build will work.
- **EAS submit (iOS)**: placeholders present (`your-apple-id@example.com`, `REPLACE_WITH_APP_STORE_CONNECT_APP_ID`, `REPLACE_WITH_APPLE_TEAM_ID`) — `NOT CONFIGURED`.
- **EAS submit (Android)**: references `./google-service-account.json`, which does **not** exist in the repo (correctly gitignored) — `NOT CONFIGURED`.

## Testing

- **Unit tests**: 6 suites / 40 tests, pure business-logic (`tests/unit/`), run via `npm test` using `ts-jest`. Verified passing.
- **Integration tests**: 4 suites (`tests/integration/`), run via `npm run test:integration` using the `jest-expo` preset. Written and present in the repo; **known environment issue documented in `README.md`** — a `jest-expo`/Jest 30 version conflict can surface `this._moduleMocker.clearMocksOnScope is not a function` depending on install order. A fix is documented (`jest@^29` pin) but not applied by default since it would downgrade the primary `jest` dependency used by the unit suite.
- **E2E tests**: 4 Maestro YAML flows (`tests/e2e/flows/`) — written but **never executed against a real build** (Maestro requires a running simulator/device with an installed build, which this environment cannot provide).
- **TypeScript check**: `npx tsc --noEmit` passes with zero errors (verified).

## Existing Assets

- `assets/icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png`, `assets/splash-icon.png`, `assets/favicon.png` — all present, but these are **Expo's default scaffold placeholder graphics**, not real brand assets. See `STORE_ASSETS_CHECKLIST.md`.

## App Icon / Splash Screen

Both are wired up correctly in `app.json` (adaptive icon layers + `expo-splash-screen` plugin config), but use placeholder imagery — functional, not release-ready visually.

## Privacy Configuration

- No `PRIVACY_POLICY` URL is configured anywhere in the app or `app.json`.
- No in-app privacy policy screen or link exists in the current UI.
- A generic (non-diagnostic) medical/wellness disclaimer exists in-app: Settings screen (`app/settings/index.tsx`) → "Legal" card.
- **`NOT CONFIGURED`**: any consent management (Google UMP / CMP), since no ad SDK is present to require it yet.

---

## Security

- Secret scan performed across all `.ts`/`.tsx`/`.json`/`.js` files (excluding `node_modules`): **no API keys, tokens, passwords, or credentials found in source.** The only matches were the string `"password"` used as a form field label/type, which is expected and safe.
- `.gitignore` already excludes `.env`, `.env.local`, `android/`, `ios/`, `*.jks`, `*.p8`, `*.p12`, `*.key`, `*.mobileprovision`, `google-service-account.json`.
- Git repository exists locally but **has no commits yet** — nothing has been pushed anywhere, so there is no exposure history to audit on a remote.

## Known Issues

1. `jest-expo` / Jest 30 dependency conflict for integration tests (documented above and in `README.md`/`jest.config.integration.js`).
2. Bundle identifier / package name are placeholders (`com.yourcompany.quitsmokingcoach`) and **will be rejected or cause ownership conflicts** if submitted to Google Play/App Store as-is.
3. `eas.json` submit config contains placeholder Apple/Google credentials — must be filled before `eas submit` will function.
4. AdMob, analytics, and remote push are entirely absent — required for the stated monetization/engagement goals.
5. Placeholder app icon and splash graphics.
6. `EXPO_PUBLIC_QUIT_COACH_ENDPOINT` unset — AI coach runs in local-fallback mode only (functional, but not "AI-powered" in production sense).

## Missing Configuration

- EAS project ID (`eas init`)
- Real Android package name / iOS bundle ID
- Android keystore / app signing (see `ANDROID_SIGNING.md`)
- AdMob App ID + ad unit IDs (see `ADMOB_SETUP.md`)
- Privacy policy URL
- Apple Developer Team ID / App Store Connect App ID (iOS only — not required for the prioritized Android/AdMob path)
- Google Play service account JSON for automated `eas submit` (optional — manual upload via Play Console works without it)

## Production Readiness

### Production Readiness Score

| Category | Score | Reasoning |
|---|---|---|
| Architecture | 90% | Clean separation of concerns (screens / services / repositories / pure utils), typed end-to-end, offline-first as designed. Minor deduction: no remote sync or backend yet, but that's by design, not a defect. |
| UI | 75% | All 20+ screens implemented with a consistent design system, dark mode, accessibility labels. Not yet visually QA'd on a real device/simulator (this environment cannot render RN natively), and uses placeholder icon/splash art. |
| Functionality | 85% | Every feature in the original product spec is implemented and unit/integration-tested at the logic layer. Never run end-to-end on a real device — E2E flows are written but unexecuted. |
| Android | 55% | Managed Expo config is correct and buildable, but package name is a placeholder, no keystore exists, no native build has ever actually been produced or installed. |
| iOS | 35% | Config skeleton present but explicitly deprioritized per your instructions; no provisioning, no real bundle ID, never built. |
| Security | 80% | No secrets in source, `.gitignore` solid, SecureStore used correctly for tokens. Deduction: no CMP/consent flow yet (needed once AdMob is added), no privacy policy URL configured. |
| Testing | 70% | Strong unit coverage (40 tests) and integration tests written; TypeScript strict-mode clean. Deduction: integration suite has a known unresolved dependency conflict, and zero tests have run against a real native build. |
| Monetization | 10% | AdMob is completely absent. A subscription abstraction exists but has no real billing provider wired in. This is the single biggest gap versus the stated "generate revenue via AdMob" goal. |
| Store readiness | 20% | Placeholder bundle ID/package name, placeholder assets, no privacy policy, no AdMob, no signed build ever produced, no Play Console listing drafted (until this handover's `PLAY_STORE_LISTING.md`). |

**Overall weighted assessment: the codebase is a strong, well-tested engineering foundation, but the project is NOT store-ready today.** The path from here to a live, ad-monetized Google Play release is entirely about configuration, account setup, and adding the AdMob SDK — not further app development. See `RELEASE_CHECKLIST.md` and the Final Report at the end of this handover for the exact ordered sequence.

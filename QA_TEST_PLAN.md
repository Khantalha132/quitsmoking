# QA TEST PLAN

Scoped to this app's actual feature set (confirmed by code inspection).
Automated coverage that already exists is noted per section; everything
else is manual and has **not yet been executed against a real device**
(this environment cannot run a native RN build — see `PROJECT_AUDIT.md`).

## Smoke Testing (run first, every build)
- [ ] App launches without crashing
- [ ] Onboarding flow completes end-to-end (5 steps)
- [ ] Home dashboard renders with live smoke-free timer
- [ ] Bottom tab navigation switches between all 5 tabs without error
- [ ] Craving Mode opens and closes without crashing

## Functional Testing

### Onboarding (`app/(onboarding)/*`)
- [ ] "Get Started" → smoking-info → motivation → quit-date → account → Home
- [ ] "I already have an account" from Welcome skips straight to Home
- [ ] Numeric fields (cigarettes/day, pack cost, cigarettes/pack, years)
      reject non-numeric input
- [ ] Continue button disabled until required fields are valid
      (automated: covered indirectly by `tests/integration/onboarding.test.ts`)
- [ ] Motivation multi-select allows multiple selections, requires ≥1
- [ ] Quit Date: "Quit Today" vs "Choose a Date" (date picker) both work
- [ ] Account screen: "Continue without account" completes onboarding
      with no name/email (automated: `tests/integration/onboarding.test.ts`)
- [ ] Account screen: filling name/email persists them (automated: same file)

### Home Dashboard
- [ ] Smoke-free timer increments live (seconds visibly ticking)
- [ ] Cigarettes-not-smoked count matches expected calculation for a
      known quit date + daily rate (automated: `tests/unit/cigaretteCalculations.test.ts`)
- [ ] Money saved matches expected calculation (automated: `tests/unit/moneyCalculations.test.ts`)
- [ ] "CRAVING NOW?" navigates to Craving Mode
- [ ] Next health milestone card shows correct next milestone (automated: `tests/unit/healthMilestones.test.ts`)

### Craving Mode (`app/craving/index.tsx`)
- [ ] 5-minute countdown displays and ticks down
- [ ] Breathing exercise toggle shows/hides the animation
- [ ] Technique grid selection is visually reflected
- [ ] "Craving Passed" logs a resisted craving and returns to previous screen
      (automated: `tests/integration/cravingLogging.test.ts` covers the repository layer)
- [ ] "I Smoked" logs a craving and navigates to the relapse flow

### Relapse Flow (`app/log/relapse.tsx`)
- [ ] Non-shaming copy displays correctly
- [ ] Trigger selection required before "Start Fresh" is enabled
- [ ] "Start Fresh" starts a new quit plan AND preserves all historical
      stats (automated: `tests/integration/relapseHandling.test.ts`)
- [ ] After relapse, current streak resets to 0 but best streak/total
      avoided/money saved are unchanged

### Cigarette Tracker (`app/log/cigarette.tsx`)
- [ ] Trigger, mood, location, notes all save correctly (automated:
      `tests/integration/cigaretteLogging.test.ts`)
- [ ] Log appears correctly in date-range-filtered queries

### Progress Screen
- [ ] Streak ring renders correct percentage
- [ ] Health milestone timeline shows correct completed/in-progress/
      upcoming states (automated: `tests/unit/healthMilestones.test.ts`)
- [ ] Achievement badges show locked/unlocked correctly (automated:
      `tests/unit/achievements.test.ts` for the unlock logic)

### Journal
- [ ] Create, edit, delete, and search all work
- [ ] Empty state displays when no entries exist
- [ ] Search filters correctly by title/body content

### Settings
- [ ] Theme switch (light/dark/system) applies immediately across all screens
- [ ] Notification toggles persist and actually schedule/cancel notifications
- [ ] Data export produces a valid, complete JSON file and opens the share sheet
- [ ] "Reset Progress" clears all data and returns to onboarding
- [ ] "Delete Account & All Data" clears all data and returns to onboarding

## Regression Testing
Re-run the full Functional Testing section above after any change to:
`src/services/database/*`, `src/utils/*`, or any onboarding/craving/
relapse screen — these are the highest-blast-radius areas.

## UI Testing
- [ ] All screens render correctly at small (iPhone SE-class) and large
      (tablet) screen sizes
- [ ] Dark mode: verify contrast/legibility on every screen, not just Home
- [ ] Dynamic font size (accessibility) doesn't break layouts
- [ ] All interactive elements have adequate touch target size

## Offline Testing
- [ ] Full app functions with device in Airplane Mode (expected: 100% of
      core features work — this is an offline-first app by design)
- [ ] AI Quit Coach falls back to local responses with no network
      (verify once `ADMOB_SETUP.md`/coach endpoint work is done — today
      it already falls back correctly per `src/services/ai/quitCoachService.ts`)

## Notification Testing
- [ ] Morning motivation notification fires at the configured time
- [ ] Notification permission prompt appears at the right moment (not
      blocking app launch)
- [ ] Notifications survive a device reboot (tests the
      `RECEIVE_BOOT_COMPLETED`/`SCHEDULE_EXACT_ALARM` permissions)
- [ ] Disabling a notification category in Settings actually cancels it

## AdMob Testing (once integrated — see ADMOB_SETUP.md)
- [ ] Banner ads render on Home and Statistics using TEST ad unit IDs
- [ ] No ads appear anywhere in Craving Mode or the relapse flow
- [ ] Interstitial (if implemented) respects frequency capping
- [ ] Rewarded ad (if implemented) only triggers on explicit user tap
- [ ] Consent flow (UMP) displays for a simulated EEA user

## Authentication Testing
- [ ] App is fully usable with zero account interaction
- [ ] Local "sign up" (name/email) persists correctly across app restarts
- [ ] Attempting real sign-in (email/Google/Apple) fails gracefully with
      a clear message, since no backend is configured today (expected
      behavior — not a bug, per `src/services/auth/authService.ts`)

## Data Persistence Testing
- [ ] Force-close and reopen the app — all logged data, streaks, and
      settings persist correctly
- [ ] Data survives an app update (install a new build over an existing
      one without clearing data — SQLite migrations should not wipe
      existing tables; verify `src/services/database/client.ts`'s
      `SCHEMA_VERSION` migration path if you ever change the schema)

## Device Compatibility
- [ ] Test on at least 2 different physical Android devices or emulator
      profiles (different screen sizes, different Android OS versions)
- [ ] Test on the oldest Android version your `minSdkVersion` claims to
      support (see `ANDROID_PACKAGE_CONFIG.md` — verify actual min
      version from build logs first)

## Performance Testing
- [ ] Cold start time is reasonable (subjective target: under 3 seconds
      to interactive on a mid-range device)
- [ ] No visible jank when scrolling long lists (journal with many
      entries, cigarette log history)
- [ ] Breathing animation in Craving Mode runs smoothly (60fps target)

## Security Testing
- [ ] Confirm no secrets are bundled into the release build (re-run the
      secret scan from `SECURITY.md` against the built bundle, not just
      source)
- [ ] Confirm SecureStore-backed values (auth tokens) are not readable
      via basic file inspection of app data on a rooted/debug device
- [ ] Confirm `.env` is never committed (already enforced by `.gitignore`)

## Release Testing
- [ ] Full smoke test suite on the actual signed `.aab`/preview `.apk`,
      not just a dev build
- [ ] Internal testing track install-and-use test (see `GOOGLE_PLAY_DEPLOYMENT.md`)
- [ ] Verify `npm run typecheck` and `npm test` are clean immediately
      before the release build (both verified clean at handover time —
      re-verify after any further changes)

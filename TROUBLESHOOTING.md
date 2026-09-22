# TROUBLESHOOTING

Scoped to this project's actual stack (managed Expo SDK 57, EAS Build,
no native folders committed). Generic React Native native-build advice
that doesn't apply here has been deliberately excluded.

## `npm install` failure
- Delete `node_modules` and `package-lock.json`, retry:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- If a specific package fails to resolve, try `npm install --legacy-peer-deps`
  — this repo's dependency tree was assembled using this flag in several
  places during development due to peer-dependency strictness across
  Expo/React 19/React Native 0.86 package versions.

## Node version mismatch
- Confirm you're on a current Node LTS: `node --version` (developed
  against v22.22.2; 20.x should also work). If you're on a much older
  Node version, install a current LTS from nodejs.org or via `nvm`.

## Expo SDK version mismatch / "Project is incompatible with this version of Expo Go"
- Ensure your Expo Go app (on your phone) is updated to the latest
  version from the Play Store/App Store — Expo Go only supports the
  current and immediately prior SDK major version. This project targets
  SDK 57.
- If you've upgraded `expo` in `package.json` without running `npx
  expo install --check`, dependency versions can drift out of sync with
  the SDK. Run:
  ```bash
  npx expo install --check
  ```

## Android SDK missing (only relevant if using local native builds)
- See `ANDROID_SETUP.md` in full. Quick check:
  ```bash
  echo $ANDROID_HOME   # macOS/Linux
  echo $env:ANDROID_HOME   # Windows PowerShell
  ```
  If empty, `ANDROID_HOME` isn't configured — revisit `ANDROID_SETUP.md` step 5.

## JAVA_HOME issue (only relevant to local native builds)
- Modern Android Studio bundles its own JDK and Gradle uses it
  automatically in most setups. If you see a JAVA_HOME-related Gradle
  error, first try removing any manually-set `JAVA_HOME` environment
  variable pointing at an incompatible JDK version and let Android
  Studio's bundled JDK take over.

## ANDROID_HOME issue
- See above. Restart your terminal after using `setx` (Windows) — it
  does not apply to already-open terminal windows.

## Gradle failure (only relevant to local native builds via `expo run:android`)
- Try a clean prebuild:
  ```bash
  npx expo prebuild --clean
  npx expo run:android
  ```
- Since this project has no committed `android/` folder, "Gradle
  failures" almost always mean the auto-generated prebuild folder is
  stale or a native config plugin (e.g. once you add AdMob's config
  plugin) needs a fresh prebuild to take effect. `--clean` regenerates
  it entirely from `app.json`.

## Metro cache issue (stale bundle, weird "module not found" after installing something new)
```bash
npx expo start --clear
```

## ADB device not detected
```bash
adb kill-server
adb start-server
adb devices
```
If still empty: check USB debugging is enabled on the device (see
`ANDROID_SETUP.md` step 10), try a different USB cable/port, and accept
any "Allow USB debugging?" prompt on the device screen.

## Emulator not starting
- Open Android Studio's Device Manager directly and launch the AVD from
  there first, to see the actual native error if one occurs (the CLI
  `emulator` command often surfaces less detail).
- Ensure virtualization is enabled in your machine's BIOS/UEFI (common
  cause on Windows, especially inside a VM or on machines with Hyper-V
  conflicts).

## EAS login failure
```bash
eas logout
eas login
```
If using SSO/2FA, ensure you're completing the browser-based auth flow
that `eas login` opens, not just typing a password at the CLI prompt.

## EAS build failure
- Read the actual build log linked in the terminal output / on
  expo.dev — the generic "build failed" message is never the real
  cause; the detailed log always is.
- Common causes for this specific project: a native config plugin
  (e.g. AdMob's) added to `app.json` → `plugins` with a malformed
  config object; an environment variable referenced in code but not set
  in the EAS build environment.

## AdMob ads not showing (once integrated)
- Confirm you're using TEST ad unit IDs during development (see
  `ADMOB_SETUP.md`) — production ad unit IDs can have near-zero fill
  rate for the first hours/days on a brand-new AdMob account/app.
- Confirm the AdMob App ID in `app.json` → the `react-native-google-mobile-ads`
  plugin config matches exactly what's registered in the AdMob dashboard.
- New ad units can take up to an hour to start serving after creation.
- Check `adb logcat` output for AdMob SDK error codes if ads silently
  fail to load.

## App crashes after release build (but works fine in Expo Go / dev build)
- This is almost always a native-module or environment-variable issue
  that only manifests in a real native build. Since this project has no
  crash-reporting SDK configured yet (`NOT CONFIGURED`, see
  `PROJECT_AUDIT.md`), you're currently blind to production crashes
  post-launch — strongly consider adding Sentry or a similar tool before
  scaling up user acquisition (see `MONETIZATION.md` and
  `BACKUP_AND_RECOVERY.md`).
- In the meantime: reproduce using a `preview` profile build (identical
  code path to production, but installable directly for local
  debugging via `adb logcat`).

## Notification not working
- Confirm notification permission was actually granted (`Settings` app
  on the device → Apps → Quit Smoking Coach → Notifications).
- Confirm `RECEIVE_BOOT_COMPLETED` and `SCHEDULE_EXACT_ALARM` permissions
  are present in the built app (`app.json` → `expo.android.permissions`
  — already configured, verify they survive if you edit `app.json`
  later).
- Android 13+ requires the runtime `POST_NOTIFICATIONS` permission,
  which `expo-notifications`'s `requestPermissionsAsync()` (used in
  `src/services/notifications/notificationService.ts`) handles
  automatically — confirm the prompt actually appeared and was accepted.

## Environment variables not loading
- Confirm the variable name is prefixed `EXPO_PUBLIC_` — any variable
  without this prefix is invisible to client code by design (Expo's
  security model, not a bug).
- Confirm you restarted the Metro bundler after editing `.env` — env
  vars are baked in at bundle time, not read live.
- For EAS cloud builds, `.env` is NOT automatically uploaded (it's
  gitignored and EAS doesn't read local files during a cloud build) —
  you must set the same variables via `eas env:create` for each build
  profile, or your cloud build will run with them unset.

## Google Play rejection
- Most common causes for an app like this: missing/invalid privacy
  policy URL, Data Safety form mismatched against actual SDK behavior
  (see `PLAY_STORE_DATA_SAFETY.md`), or an incomplete Ads declaration.
  Re-check `RELEASE_CHECKLIST.md`'s Legal/Store Requirements section
  against the actual rejection reason Google provides in Play Console's
  review status — they always give a specific policy reference.

## `jest-expo` integration test failure: "this._moduleMocker.clearMocksOnScope is not a function"
- Documented in detail at the top of `jest.config.integration.js` and
  in `README.md`. This is a version-alignment issue between
  `jest-expo@57.0.4`'s transitive dependencies and `jest@30.x`. Does
  NOT affect `npm test` (the primary unit suite runs on `ts-jest`
  directly). Fix: pin `jest@^29` as a devDependency if you need the
  integration suite running immediately, or check for a newer
  `jest-expo` release that has since aligned its own dependencies.

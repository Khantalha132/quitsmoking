# LOCAL DEVELOPMENT GUIDE

## Start the development server
```bash
npx expo start
```
Then either:
- Press `a` to open on a connected Android device/emulator
- Press `i` to open on iOS Simulator (macOS only)
- Press `w` to open in a web browser (limited support — `expo-sqlite`'s
  web target has a known WASM asset resolution gap on this SDK version;
  do not rely on `web` for real testing of this app)
- Scan the QR code with the **Expo Go** app on a physical device

## Run on Android
```bash
npx expo start --android
```
Requires either an emulator running or a USB-connected device with
debugging enabled (see `ANDROID_SETUP.md`).

## Run on iOS (macOS only)
```bash
npx expo start --ios
```
Requires Xcode and the iOS Simulator installed. iOS is deprioritized per
project instructions but this command works identically to Android once
Xcode is set up.

## Run on Web
```bash
npx expo start --web
```
Supported for quick UI iteration only. `expo-sqlite`'s web build target
has a packaging gap in this SDK version (see `PROJECT_AUDIT.md` /
`TROUBLESHOOTING.md`) — screens that touch the database will not
function correctly on web. Not a target platform for this release.

## Clear Metro cache
```bash
npx expo start --clear
```
Use this whenever you see stale-bundle symptoms (a code change doesn't
seem to take effect, or you get confusing "module not found" errors after
adding a new package).

## Reinstall dependencies from scratch
```bash
rm -rf node_modules package-lock.json      # macOS/Linux
# Windows PowerShell:
Remove-Item -Recurse -Force node_modules, package-lock.json

npm install
npx expo start --clear
```

## Type-check the whole project
```bash
npm run typecheck
```

## Run tests
```bash
npm test                  # unit tests (fast, no native deps)
npm run test:coverage     # unit tests with coverage report
npm run test:integration  # integration tests (jest-expo — see TROUBLESHOOTING.md if this fails)
```

## Common troubleshooting during development

| Symptom | Fix |
|---|---|
| Change not showing up | `npx expo start --clear` |
| "Unable to resolve module X" after `npm install`ing something new | Stop Metro, run `npx expo start --clear` again |
| Port already in use | `npx expo start --port 8082` (or kill the process holding 8081) |
| Emulator not detected | `adb devices` — if empty, restart ADB: `adb kill-server && adb start-server` |

See `TROUBLESHOOTING.md` for a fuller list.

## Creating a development build (native modules testing)

If you add a native module that isn't in Expo Go (e.g. `react-native-google-mobile-ads` once you add AdMob — see `ADMOB_SETUP.md`), Expo Go will no longer be able to run the app; you need a **development build**:
```bash
eas build --profile development --platform android
```
Install the resulting `.apk` on your device, then run:
```bash
npx expo start --dev-client
```

## Creating a production build

See `PRODUCTION_BUILD.md` for the full walkthrough. Short version:
```bash
eas build --profile production --platform android
```

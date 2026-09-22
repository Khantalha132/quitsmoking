# PRODUCTION BUILD GUIDE

This project uses **EAS Build** exclusively — there is no committed
native `android/`/`ios/` folder, so generic `gradlew`/`xcodebuild`
commands do not apply here (verified — see `PROJECT_AUDIT.md`).

## Build profiles (defined in `eas.json`, already present in the repo)

| Profile | Purpose | Android output | iOS output |
|---|---|---|---|
| `development` | Local dev-client testing with native modules | `.apk` (internal) | Simulator/device build |
| `preview` | Internal QA/testing before release | `.apk` (internal) | Ad-hoc/internal build |
| `production` | Store submission | `.aab` (app bundle) | `.ipa` |

## One-time setup

```bash
npm install -g eas-cli
eas login
eas init          # links this project to your EAS account, writes projectId into app.json
```

## Development build

```bash
eas build --profile development --platform android
```
Produces an installable `.apk` with a dev client, letting you use
`npx expo start --dev-client` for fast-refresh development that includes
any native modules (e.g. AdMob, once added) that Expo Go can't run.

## Preview build (Android)

```bash
eas build --profile preview --platform android
```
Produces a standalone `.apk` — install directly on a device (no Play
Store needed) for realistic pre-release QA. This is what you should test
AdMob rendering, notifications, and the full onboarding flow against
before ever uploading to Play Console.

## Production build (Android — the one you upload to Play Console)

```bash
eas build --profile production --platform android
```
Produces a signed `.aab` (Android App Bundle — required format for new
Play Store submissions; raw `.apk` uploads are no longer accepted for
new apps). Download link is provided in the terminal output and on your
EAS dashboard (https://expo.dev) when the build finishes.

### Verify the production build before publishing

1. Since `.aab` files can't be installed directly on a device, either:
   - Use `bundletool` to generate a device-installable `.apks` from the
     `.aab` for local testing, or
   - Simpler: run a **preview** build (`.apk`) with identical code and
     verify that instead — the only meaningful difference between
     preview and production profiles in this project's `eas.json` is the
     Android output format (`apk` vs `app-bundle`), not the JS bundle
     itself.
2. Confirm the app launches, onboarding completes, notifications
   request permission correctly, and (once integrated) ads render using
   test ad unit IDs.
3. Run `npm run typecheck` and `npm test` locally immediately before
   kicking off the production build — these should already be clean
   (verified at handover), but re-confirm after any further code changes.

## Production build (iOS — for future reference, deprioritized now)

```bash
eas build --profile production --platform ios
```
Requires an active Apple Developer Program membership ($99/year), a real
Team ID, and provisioning — none of which are configured in this project
yet (`eas.json`'s `submit.production.ios` block is still placeholder
values). Not required for the Android/AdMob launch path this handover
prioritizes.

## Build both platforms at once

```bash
eas build --platform all --profile production
```
Only meaningful once iOS credentials are actually configured — for now,
scope every command to `--platform android`.

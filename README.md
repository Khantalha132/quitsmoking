# Quit Smoking Coach

A free, offline-first Quit Smoking / Stop Smoking mobile app built with
React Native, Expo, TypeScript, and Expo Router — one codebase for iOS
and Android. Monetized via Google AdMob and a $5 lifetime Premium purchase (production credentials required — see
`ADMOB_SETUP.md`).

**This README is the starting point for the whole project.** Every
supporting document referenced below lives at the repo root — see
`DOCUMENTATION_INDEX.md` for the full map.

## Product Overview

Quit Smoking Coach helps people quit smoking by tracking their
smoke-free time, cigarettes avoided, and money saved; giving them
in-the-moment tools during cravings; showing an educational health
recovery timeline; and handling relapses without shame or lost progress.
The app is fully usable without creating an account and works entirely
offline.

## Features

Onboarding · live smoke-free timer · cigarette & craving tracking ·
emergency Craving Mode with guided breathing · health recovery timeline
· money-saved breakdown & savings goals · achievement badges · daily
motivation · configurable local notifications · statistics (Today/Week/
Month/Year/All-Time) · personal journal · non-shaming relapse handling ·
light/dark/system theming · data export · pluggable auth/subscription/AI
coach abstractions.

Full feature-by-feature detail and code-level pointers: `PROJECT_AUDIT.md`.

## Technology Stack

Expo SDK 57 · React Native 0.86 · React 19 · TypeScript 6 (strict) ·
Expo Router · NativeWind/Tailwind · expo-sqlite · expo-secure-store ·
expo-notifications · react-native-svg · EAS Build. Full breakdown:
`PROJECT_AUDIT.md`.

## Requirements

See `SETUP_GUIDE.md` for the complete fresh-machine walkthrough. Short
version: Node.js LTS, npm, Git. Android Studio is **optional** (only
needed for local emulator/native builds — EAS Build handles production
builds in the cloud without it).

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd quitsmoking
npm install
cp .env.example .env      # optional — every variable is optional
npx expo start
```

## Environment Variables

See `.env.example` for the full documented list (AdMob, AI coach
endpoint, optional cloud sync, optional RevenueCat). The app runs fully
functional with an empty `.env` file.

## Development

```bash
npx expo start              # start Metro, scan QR with Expo Go
npx expo start --android    # open on Android emulator/device
npm run typecheck           # strict TypeScript check
npm test                    # unit tests (40 passing)
npm run test:integration    # integration tests (see note in Testing below)
```
Full guide: `DEVELOPMENT_GUIDE.md`. Local Android Studio/emulator setup:
`ANDROID_SETUP.md`.

## Android

Package configuration, permissions, and everything you need to change
before release: `ANDROID_PACKAGE_CONFIG.md`. Signing/keystore: 
`ANDROID_SIGNING.md`. Production builds: `PRODUCTION_BUILD.md`.

## iOS

Deprioritized per project direction, but the config skeleton exists in
`app.json` for future use. See the iOS sections of `PROJECT_AUDIT.md`
and `PRODUCTION_BUILD.md` when you're ready to pursue it.

## AdMob

**Not yet integrated** — this is the top priority remaining item. Full
step-by-step integration guide: `ADMOB_SETUP.md`. Where ads should
appear: `AD_PLACEMENT_STRATEGY.md`. Privacy/consent requirements:
`ADMOB_PRIVACY_CONSENT.md`.

## Testing

```bash
npm test                  # 40 unit tests, ts-jest — verified passing
npm run test:coverage
npm run test:integration  # jest-expo — see known issue below
```
> `jest-expo`'s bundled dependencies have a version conflict with Jest
> 30 in this environment (documented in full at the top of
> `jest.config.integration.js` and in `TROUBLESHOOTING.md`). Does not
> affect the primary unit suite. E2E test flows (Maestro) are written in
> `tests/e2e/flows/` but require a real built app to execute — see
> `tests/e2e/README.md`.

Full QA plan: `QA_TEST_PLAN.md`. Pre-release checklist: `RELEASE_CHECKLIST.md`.

## Production Build

```bash
eas build --profile production --platform android
```
Full guide, including credentials setup: `PRODUCTION_BUILD.md`.

## Google Play Deployment

Complete beginner-friendly, step-by-step guide from account creation to
live rollout: `GOOGLE_PLAY_DEPLOYMENT.md`. Store listing copy:
`PLAY_STORE_LISTING.md`. Required assets: `STORE_ASSETS_CHECKLIST.md`.

## Privacy

Privacy policy requirements: `PRIVACY_POLICY_REQUIREMENTS.md`. Data
Safety form checklist: `PLAY_STORE_DATA_SAFETY.md`. Health/medical
disclaimer requirements: `HEALTH_DISCLAIMER_REQUIREMENTS.md`. Security
practices and current secret-scan results: `SECURITY.md`.

## Monetization

AdMob is the primary and currently only planned revenue model. Full
detail, future options, and how to measure performance:
`MONETIZATION.md`.

## Troubleshooting

`TROUBLESHOOTING.md` covers npm/Node/Expo/Android/EAS/AdMob/Play Store
issues specific to this exact stack.

## Project Structure

```
app/            Expo Router screens (onboarding, tabs, craving, log, settings)
src/            components, constants, features, hooks, services, theme, types, utils
tests/          unit, integration, e2e
assets/         icon, splash, adaptive icon layers (placeholder graphics — see STORE_ASSETS_CHECKLIST.md)
```
Full breakdown with responsibilities per folder: `PROJECT_AUDIT.md`.

## Documentation Index

See `DOCUMENTATION_INDEX.md` for the complete list of every document in
this handover package and when to use each one.

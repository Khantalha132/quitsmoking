# Fixes (re-packaged)

## Why `npm install` failed

The previous zip guessed Expo patch versions that **do not exist** on npm, e.g. `expo-device@~57.0.4`. Real latest is `expo-device@~57.0.2`.

All `expo-*` and React Native companion versions in `package.json` now match Expo SDK 57's official `bundledNativeModules.json`.

## Install (Windows)

```bat
cd D:\quitsmoking
rmdir /s /q node_modules
del package-lock.json
npm install
npx expo start --clear
```

If anything still mismatches:

```bat
npx expo install --fix
```

Do **not** hand-edit Expo package versions. Use `npx expo install --fix`.

## What changed vs original zip

- `expo` → `~57.0.24` (CLI asked for this; includes RN 0.86.3 + Hermes memory/startup fixes)
- `expo-router` → `~57.0.22`
- Companion packages aligned to SDK 57 (device, sqlite, splash, reanimated 4.5.1, worklets 0.10.1, gesture-handler 2.32, etc.)
- `.npmrc` has `legacy-peer-deps=true` for NativeWind / lucide peers

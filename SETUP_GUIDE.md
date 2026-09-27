# SETUP GUIDE — From a Fresh Computer to a Running App

This assumes **Windows**, with notes for macOS/Linux where relevant. Follow steps in order.

---

## 1. Prerequisites

### 1.1 Install Node.js and npm

Download the **LTS version** from https://nodejs.org (npm is bundled in).

Verify:
```bash
node --version
npm --version
```
This project was developed/tested against Node `v22.22.2` and npm `10.9.7`. Any current Node LTS (20.x or 22.x) is expected to work.

### 1.2 Install Git

Download from https://git-scm.com/download/win. Verify:
```bash
git --version
```

### 1.3 Do you need Android Studio?

**Short answer: not strictly, if you use EAS Build (cloud builds). You DO need it if you want to run the app locally on an emulator or build locally without EAS.**

This project is a **managed Expo workflow** — there is no `android/` folder committed to the repo. You have two paths:

| Path | Requires Android Studio? | Notes |
|---|---|---|
| **A. EAS Build (cloud)** | No | `eas build --platform android` builds in Expo's cloud. You only need an EAS account and the EAS CLI. Recommended for producing your actual release `.aab`. |
| **B. Local native run** (`npx expo run:android`) | **Yes** | This generates a local `android/` folder (via `expo prebuild`) and compiles it with your local Android SDK/Gradle. Needed for local emulator testing, debugging with native tools, or if you want to avoid EAS entirely. |

**Recommendation for this project: use Expo Go / `npx expo start` for day-to-day development (no Android Studio needed at all), and EAS Build for your actual release binary.** Install Android Studio only if you specifically need an emulator or local native debugging.

If you do want Android Studio:
1. Download from https://developer.android.com/studio
2. During setup, ensure it installs: Android SDK, Android SDK Platform-Tools, Android Virtual Device (AVD) support
3. Open Android Studio → **More Actions → SDK Manager** → under **SDK Platforms**, install the latest stable Android version. Under **SDK Tools**, ensure **Android SDK Build-Tools** and **Android Emulator** are checked.

### 1.4 Java / JDK

Required only for local native builds (Path B above). Android Studio bundles a compatible JDK automatically as of recent versions — you generally do not need to install a separate JDK unless a build error says otherwise.

### 1.5 Expo CLI / EAS CLI

You do **not** globally install "Expo CLI" anymore — it runs via `npx expo ...` using the version pinned in this project's `package.json`.

You **do** need the EAS CLI globally for cloud builds:
```bash
npm install -g eas-cli
eas --version
```

---

## 2. Clone and Install

```bash
git clone YOUR_REPOSITORY_URL
cd quitsmoking
npm install
```

This installs every dependency listed in `package.json`. No native install step is required for the managed workflow.

---

## 3. Configure Environment Variables

```bash
copy .env.example .env      # Windows
# or: cp .env.example .env  # macOS/Linux
```

Open `.env` and fill in only what you actually plan to use (every variable is optional — see `.env.example` for what each one does). For the initial free/AdMob-only release, you can leave `.env` entirely empty; the app runs fully offline without it.

---

## 4. Run the App

```bash
npx expo start
```

This starts the Metro bundler and shows a QR code. Scan it with the **Expo Go** app (install from Play Store/App Store) on a physical device on the same Wi-Fi network — this is the fastest way to see the app running with zero native tooling installed.

To open in an emulator instead (requires Android Studio, see 1.3):
```bash
npx expo start --android
```

---

## 5. Verify the Project Builds and Tests Pass

```bash
npm run typecheck     # TypeScript strict-mode check — should report 0 errors
npm test               # Unit tests — should report 40 passing
```

---

## 6. Next Steps

Once the app runs locally, proceed to:
- `ANDROID_SETUP.md` if you want local Android Studio/emulator development
- `ADMOB_SETUP.md` to add monetization
- `PRODUCTION_BUILD.md` to produce your first `.aab` for Google Play
- `GOOGLE_PLAY_DEPLOYMENT.md` to publish


### AdMob and Expo Go

`react-native-google-mobile-ads` requires a native build. Expo Go does not contain the Google Mobile Ads native module, so ads are intentionally disabled when the app is opened in Expo Go. For real AdMob testing, build the app with the included Expo config plugin using an EAS development/preview build or a local native build.

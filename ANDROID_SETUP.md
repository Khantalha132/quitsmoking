# ANDROID STUDIO SETUP

This is only required if you want to run the app on a **local emulator**
or produce **local native builds** without EAS. If you're using EAS Build
for everything (recommended for release), skip to `PRODUCTION_BUILD.md`
instead — you don't need any of this.

---

## 1. Install Android Studio

Download from https://developer.android.com/studio and run the installer.
Accept the default "Standard" install type — this pulls in the Android
SDK automatically.

## 2. Install the Android SDK

Android Studio installs a default SDK automatically. To verify/adjust:
**More Actions → SDK Manager** (or **Settings → Languages & Frameworks →
Android SDK** if a project is already open).

## 3. Install the required SDK Platform

Since this project does not pin an explicit `compileSdkVersion` in
`app.json` (it inherits Expo SDK 57's defaults — see `PROJECT_AUDIT.md`),
install the **latest stable Android SDK Platform** shown in the SDK
Manager (at minimum, Android 14 / API 34, ideally the newest stable at
build time).

In **SDK Manager → SDK Platforms**: check the latest stable version → Apply.

## 4. Install SDK Build Tools

In **SDK Manager → SDK Tools**: check **Android SDK Build-Tools** (latest),
**Android SDK Command-line Tools**, **Android Emulator**, **Android SDK
Platform-Tools** → Apply.

## 5. Configure `ANDROID_HOME`

Windows (PowerShell, run as your user — add to your profile to persist):
```powershell
setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
setx PATH "$env:PATH;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator"
```
Restart your terminal after running `setx`. Verify:
```powershell
echo $env:ANDROID_HOME
adb --version
```

macOS/Linux (add to `~/.zshrc` / `~/.bashrc`):
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk   # macOS
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
```

## 6. Configure Java/JDK

Modern Android Studio bundles a compatible JDK (JBR) and Gradle uses it
automatically for the vast majority of setups — **you typically do not
need a separate JDK install.** Only install one manually if a Gradle
build error explicitly complains about a missing/incompatible JDK.

## 7. Configure an Emulator (AVD)

**More Actions → Virtual Device Manager → Create Device** → pick a
Pixel-class phone profile → select a system image (a recent stable
Android version, "with Google Play" recommended so you can test the real
Play Store/AdMob environment) → Finish.

## 8. Start the Emulator

From Android Studio's Device Manager, click the ▶ play icon next to your
AVD. Or from the command line:
```bash
emulator -avd YOUR_AVD_NAME
```

## 9. Connect a Physical Android Device (alternative to emulator)

Use a real device if possible — it's faster and closer to what real users
experience, and it's required to properly test AdMob rendering and
notification behavior.

## 10. Enable USB Debugging on the Device

On the phone: **Settings → About phone** → tap **Build number** 7 times
to unlock Developer Options → back out to **Settings → Developer options**
→ enable **USB debugging**. Connect via USB and accept the "Allow USB
debugging?" prompt that appears on the phone.

## 11. Verify ADB Sees the Device

```bash
adb devices
```
You should see your device or emulator listed with status `device` (not
`unauthorized` or `offline`).

## 12. Run the Application

From the project root:
```bash
npx expo start --android
```
This will build/install a development client and launch it on whichever
device/emulator ADB currently sees (emulator or physical device — if
both are connected, Metro will prompt you to choose).

If you instead just want to preview in **Expo Go** (fastest, no native
build step at all):
```bash
npx expo start
```
then press `a` in the terminal, or scan the QR code with the Expo Go app.

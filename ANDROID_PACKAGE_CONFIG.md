# ANDROID PACKAGE CONFIGURATION

All Android identity/version fields for this managed-Expo project live in
**one place: `app.json`**. There is no separate `build.gradle` to edit
(none exists in the repo — see `PROJECT_AUDIT.md`).

| Field | Current value | Location | Action needed |
|---|---|---|---|
| Application ID | `com.yourcompany.quitsmokingcoach` | `app.json` → `expo.android.package` | **Must change** to your real reverse-domain ID (e.g. `com.acmehealth.quitsmokingcoach`) before any release build. This value is permanent once published — Google Play does not allow changing it later. |
| App name (display) | `Quit Smoking Coach` | `app.json` → `expo.name` | Change if you want a different public-facing name. |
| Version name | `1.0.0` | `app.json` → `expo.version` | Bump per release per `VERSIONING.md`. |
| Version code | Not statically set | `eas.json` → `"appVersionSource": "remote"` | EAS auto-increments this remotely on every build. No manual edit needed unless you switch to `"appVersionSource": "local"`. |
| Package name (same as Application ID on Android) | Same as above | Same field | — |
| Minimum Android version | Not explicitly overridden | Inherited from Expo SDK 57 defaults | Verify actual value in your `eas build` logs; add `app.json` → `expo.android.minSdkVersion` if you need to raise it. |
| Target SDK | Not explicitly overridden | Inherited from Expo SDK 57 defaults | Same as above — Expo keeps this current with each SDK release, which is what Google Play requires (they mandate a recent target SDK for all new submissions). |
| Compile SDK | Not explicitly overridden | Inherited from Expo SDK 57 defaults | Same as above. |
| Permissions | `RECEIVE_BOOT_COMPLETED`, `SCHEDULE_EXACT_ALARM` | `app.json` → `expo.android.permissions` | Both required for local notification scheduling to survive device reboot. Add `com.google.android.gms.permission.AD_ID` automatically once you add the AdMob plugin (see `ADMOB_SETUP.md` — the AdMob Expo config plugin handles this). |
| Notification permissions | Runtime-requested via `expo-notifications` | `src/services/notifications/notificationService.ts` → `requestNotificationPermissions()` | Already implemented — asks at first notification-settings interaction, not blocking app launch. |
| Internet permission | Implicit | Granted automatically by the Expo/RN build process | No action needed. |
| AdMob configuration | `NOT CONFIGURED` | N/A | See `ADMOB_SETUP.md` — requires adding the `react-native-google-mobile-ads` config plugin to `app.json` → `expo.plugins`, which injects the required `<meta-data>` AdMob App ID tag into the generated Android manifest automatically. |
| Adaptive icon | Configured | `app.json` → `expo.android.adaptiveIcon` | Functional, but placeholder art — see `STORE_ASSETS_CHECKLIST.md`. |

## How to change the Application ID safely

1. Edit `app.json` → `expo.android.package` (and `expo.ios.bundleIdentifier` if you want them to match, which is conventional but not required).
2. If you've already run `expo prebuild` locally (generating a local `android/` folder), delete it and re-run prebuild, or just let the next `eas build` regenerate it from `app.json` — EAS Build always regenerates native folders fresh from your Expo config, so no stale Gradle files linger.
3. If you've already registered the OLD package name in AdMob or Play Console, you'll need to update those registrations to match, or start fresh — package name mismatches between your build and Play Console/AdMob registration will cause upload/ad-serving failures.

**Do this before your first EAS build**, not after — changing it later means every previous internal-testing build becomes orphaned under the old ID.

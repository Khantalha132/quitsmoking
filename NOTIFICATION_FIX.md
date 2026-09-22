# Notification / Expo Go Fix

## Why Expo Go showed the error

Android remote-notification native functionality is not included in Expo Go on SDK 53+.
The application therefore must not touch `expo-notifications` while running in Expo Go.

`src/services/notifications/notificationService.ts` now lazy-loads `expo-notifications`
and detects Expo Go using `Constants.executionEnvironment === "storeClient"`.

In Expo Go:
- the app continues to work
- notification settings can be saved
- notification scheduling is skipped

In a development, preview, or production build:
- local notifications are enabled
- notification permissions can be requested
- daily/milestone/savings notifications can be scheduled

## Run the app in Expo Go

```powershell
npx expo start -c
```

The notification features are intentionally inactive in Expo Go.

## Test real Android notifications

Create an Android development build:

```powershell
npx eas login
npx eas init
npx eas build --platform android --profile development
```

Install the resulting APK on the Android phone, then open the app from the installed development build.

For a production-like APK:

```powershell
npx eas build --platform android --profile preview
```

## Route warning

`app/settings/index.tsx` already exports `SettingsScreen` as its default export.
The previous warning was caused in the route dependency chain while `expo-notifications`
was throwing during module initialization. After the lazy-load fix, clear Metro's cache:

```powershell
npx expo start -c
```

If the warning remains, stop all Metro/Node processes and restart the command above.

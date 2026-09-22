# Current Fixes

- Fixed Expo Go Android crash caused by eager `expo-notifications` initialization.
- Notification service now lazy-loads the native module and safely disables notifications in Expo Go.
- Real local notifications remain available in development/preview/production builds.
- Removed `SCHEDULE_EXACT_ALARM` from Android permissions.
- `app/settings/index.tsx` has a valid default React component export.
- Android/iOS identifiers are set to `com.quitsmoking.coach`; verify availability before publishing.
- EAS project ID remains account-specific and must be generated with `npx eas init`.

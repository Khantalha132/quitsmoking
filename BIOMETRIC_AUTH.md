# Biometric authentication (App Lock)

## What it does

| Feature | Behavior |
|---------|----------|
| App Lock | Settings → Privacy & security → App Lock |
| Cold start | If enabled, full-screen lock until Face ID / fingerprint / PIN succeeds |
| Background | Re-locks after grace period (Immediately / 1 min / 5 min) |
| Enable safety | Must pass one successful auth before lock can be turned on |
| Sensitive actions | Export data and delete account can require biometric confirmation |

## Platform setup

- `expo-local-authentication` (plugin in `app.config.js`)
- iOS: `NSFaceIDUsageDescription`
- Android: `USE_BIOMETRIC`, `USE_FINGERPRINT`

## Code

| File | Role |
|------|------|
| `src/services/biometricAuthService.ts` | Capability detection, authenticate, settings |
| `src/components/ui/AppLockScreen.tsx` | Lock UI |
| `app/_layout.tsx` | Cold start + AppState re-lock |
| `app/settings/index.tsx` | Toggle + grace period |

## Notes

- Requires a device (or emulator) with screen lock / biometrics enrolled
- Does not replace account login (email / OTP); protects on-device privacy


## Privacy overlay (app switcher)

When the app becomes `inactive` or `background`, `PrivacyOverlay` covers the UI so the OS task switcher does not show journal/craving content.

- Component: `src/components/ui/PrivacyOverlay.tsx`
- Wired in: `app/_layout.tsx` (shows on inactive **before** background snapshot on iOS)
- Independent of App Lock — always on for all users

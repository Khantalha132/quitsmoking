# Google Sign-In setup (production)

Package / application ID: **`com.quitsmoking.coach`**

Google Sign-In uses `@react-native-google-signin/google-signin` (native account picker).  
It does **not** work in Expo Go. Use an EAS development or production build.

## 1. Google Cloud Console

1. Create or select a project: https://console.cloud.google.com/
2. **APIs & Services → OAuth consent screen**  
   - User type: External (or Internal for Workspace-only)  
   - App name: Quit Smoking Coach  
   - Support email, developer contact  
   - Scopes: `email`, `profile`, `openid`
3. **Credentials → Create credentials → OAuth client ID**

### A. Web client (required)

- Application type: **Web application**  
- Copy the **Client ID** → `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`  
- No client secret is used in the mobile app.

### B. Android client (required for Play builds)

- Application type: **Android**  
- Package name: `com.quitsmoking.coach`  
- SHA-1 certificate fingerprint:
  - **Debug** (local): `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android`
  - **EAS / Play App Signing**: Expo dashboard → credentials, or Play Console → App integrity → App signing key certificate SHA-1
- Create one Android client per SHA-1 you use (debug + release).

### C. iOS client (optional)

- Application type: iOS  
- Bundle ID: `com.quitsmoking.coach`  
- Set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` if shipping iOS.

## 2. App environment

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxxx.apps.googleusercontent.com
```

EAS secrets:

```bash
eas secret:create --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value "xxxxx.apps.googleusercontent.com"
```

## 3. Rebuild native binary

```bash
npx expo install @react-native-google-signin/google-signin
eas build -p android --profile preview
```

Config plugin is already listed in `app.config.js`.

## 4. Flow in the app

| Path | Behavior |
|------|----------|
| Get started | Onboarding (habits → why → date) → **Continue with Google** → Home |
| Log in with Google | Google picker → if onboarding done → Home; else continue onboarding |
| Cancel / fail | Stay on screen, show error, allow retry — no silent entry |

## 5. Session

- Google **ID token** stored in **SecureStore** (`provider: google`)
- User row: `auth_provider = google`, email/name from Google
- Logout: `GoogleSignin.signOut()` + clear SecureStore

## 6. Checklist before claiming production-ready

- [ ] Web client ID in env / EAS secrets  
- [ ] Android client with **Play App Signing** SHA-1  
- [ ] OAuth consent screen published (or test users added)  
- [ ] Tested on a real device with a production/preview AAB/APK  
- [ ] Cancel path shows error and does not open Home  

Until the checklist is complete, Google Sign-In will show a configuration error instead of a fake success.

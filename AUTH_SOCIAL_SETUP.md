# Authentication setup — Google, Facebook, Email

Package: **com.quitsmoking.coach**

## Methods

| Method | Works in Expo Go | Needs EAS build | Cloud console |
|--------|------------------|-----------------|---------------|
| Email + password | Yes (device-local) | No | None |
| Google | No | Yes | Google Cloud OAuth |
| Facebook | No | Yes | Meta Developer App |

---

## Email / password

- Register and login store credentials in **SecureStore** on the device.
- No password is sent to a server in the current architecture.
- Good for offline use; for multi-device cloud accounts you would later add a backend.

No env vars required.

---

## Google

See **GOOGLE_AUTH_SETUP.md**.

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxxx.apps.googleusercontent.com
```

---

## Facebook

1. Create an app at https://developers.facebook.com/
2. Add **Facebook Login** product.
3. Settings → Basic: copy **App ID** and **Client Token**.
4. Android: package `com.quitsmoking.coach`, add key hashes (debug + Play signing).
5. Put in `.env`:

```env
EXPO_PUBLIC_FACEBOOK_APP_ID=1234567890
EXPO_PUBLIC_FACEBOOK_CLIENT_TOKEN=your_client_token
```

6. Rebuild:

```bash
npx expo install react-native-fbsdk-next
eas build -p android --profile preview
```

**Never** put the Facebook **App Secret** in the mobile app.

---

## UI entry points

- Onboarding **Account** step: Google · Facebook · Register email · Log in email  
- **Log in** screen: same options  

Cancel on social login shows an error and does not open Home.

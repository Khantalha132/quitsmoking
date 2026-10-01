# Authentication — Twilio Verify OTP

## Architecture

```
Mobile app (Expo)
   │  HTTPS  POST /auth/otp/start | /auth/otp/verify
   ▼
backend/  (Express)
   │  Twilio REST API (Account SID + Auth Token + Verify Service SID)
   ▼
User's phone (SMS with one-time code)
```

- **Real SMS** via Twilio Verify — no hardcoded codes
- **Secrets only on the server** (`backend/.env`)
- Mobile only needs `EXPO_PUBLIC_AUTH_API_BASE_URL`

## Files

| Path | Role |
|------|------|
| `backend/src/server.js` | Twilio start/check + JWT |
| `backend/.env.example` | Server secrets template |
| `src/services/auth/otpAuthService.ts` | Mobile client |
| `src/services/auth/authService.ts` | Email + phone façade |
| `app/auth/phone.tsx` | Phone + code UI |
| `app/auth-login.tsx` | Entry: phone button when API URL set |

## Quick start

### Server

```bash
cd backend
cp .env.example .env
# TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID, JWT_SECRET
npm install
npm run dev
```

### Mobile

```env
# root .env
EXPO_PUBLIC_AUTH_API_BASE_URL=http://10.0.2.2:8787
```

```bash
npx expo start --clear
```

Log In → **Continue with phone (SMS code)** → enter E.164 number → enter SMS code.

## Environment variables

### Backend (secret)

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SERVICE_SID=
JWT_SECRET=
PORT=8787
```

### Mobile (public)

```env
EXPO_PUBLIC_AUTH_API_BASE_URL=https://your-auth-api.example.com
```

## Error handling (client)

| Situation | Behavior |
|-----------|----------|
| Invalid phone | Toast + stay on phone step |
| Twilio send failure | Toast with server message |
| Wrong / expired code | Toast; user can resend after cooldown |
| Rate limited | Server 429 message |
| API URL missing | Phone screen explains configuration |

## Session

- JWT stored in SecureStore after successful verify
- User row: `authProvider: "phone"`, `phone: E.164`
- Logout clears token and sets `authProvider: "none"`

## Also available

Email + password local accounts still work without the backend (offline / guest path).

## Secure JWT storage (mobile)

| Rule | Implementation |
|------|----------------|
| Storage | `expo-secure-store` → iOS Keychain / Android Keystore |
| Not used | AsyncStorage, SQLite, plain files, Redux/persisted state |
| Accessibility | `AFTER_FIRST_UNLOCK` (default) |
| Metadata | `exp` / provider / subject stored separately (not the secret) |
| Expiry | Client decodes `exp` only to refresh or logout — **never** trusts JWT for auth decisions |
| Refresh | `sessionService.getAccessToken()` refreshes near expiry via `/auth/session/refresh` |
| 401 | Clears SecureStore tokens automatically |
| Logging | Token values are never logged |
| Logout | `clearAuthTokens()` deletes access + refresh + meta keys |

Code:
- `src/services/secureStore.ts` — storage primitives
- `src/services/auth/sessionService.ts` — valid token + refresh lifecycle

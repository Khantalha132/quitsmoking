# Auth API — Twilio Verify

Sends and checks real SMS OTPs. Twilio credentials never leave this server.

## 1. Twilio setup

1. Create account at https://www.twilio.com  
2. Console → **Verify** → **Services** → Create service (e.g. `QuitSmokingCoach`)  
3. Copy **Service SID** (`VA…`)  
4. From Account dashboard copy **Account SID** (`AC…`) and **Auth Token**

Trial accounts can only SMS verified “caller ID” numbers until you upgrade.

## 2. Configure

```bash
cd backend
cp .env.example .env
# edit .env with real TWILIO_* and JWT_SECRET
npm install
npm run dev
```

Server listens on `http://0.0.0.0:8787`.

## 3. Point the mobile app

In project root `.env`:

```env
# Android emulator → host machine
EXPO_PUBLIC_AUTH_API_BASE_URL=http://10.0.2.2:8787

# Physical device on same Wi‑Fi → your computer's LAN IP
# EXPO_PUBLIC_AUTH_API_BASE_URL=http://192.168.1.20:8787

# Production
# EXPO_PUBLIC_AUTH_API_BASE_URL=https://auth.yourdomain.com
```

Restart Expo after changing env (`npx expo start --clear`).

## 4. API

| Method | Path | Body | Notes |
|--------|------|------|--------|
| POST | `/auth/otp/start` | `{ "phone": "+14155552671" }` | Rate limited |
| POST | `/auth/otp/verify` | `{ "phone": "+…", "code": "123456" }` | Returns JWT |
| POST | `/auth/session/refresh` | Bearer token | New JWT |
| GET | `/auth/me` | Bearer token | Phone claim |
| GET | `/health` | — | Liveness |

Phone must be **E.164** (`+` and country code).

## 5. Production deploy

Deploy `backend/` to Railway, Render, Fly.io, or a VPS with HTTPS.  
Set the same env vars in the host’s secret store.  
Point `EXPO_PUBLIC_AUTH_API_BASE_URL` at the HTTPS URL.

## Security

- `TWILIO_AUTH_TOKEN` and `JWT_SECRET` are **server-only**
- Rate limits on start (8/hour/IP+phone) and verify (12/15min)
- Mobile app only stores the JWT in SecureStore after a successful verify

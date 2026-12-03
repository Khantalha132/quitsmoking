# SECURITY REMEDIATION REPORT — Quit Smoking Coach

**Date:** 2026-12-03

---

## 1. Authentication & Credentials

| Finding | Severity | Status | Action taken / required |
|---------|----------|--------|-------------------------|
| Plaintext password storage | Critical | **Absent** | Confirmed: `emailAuthService` + `secureStore` store salted hash only. |
| Non-empty token treated as verified session | Medium | Review | Local tokens are `local-session-{id}`. OAuth tokens stored with provider metadata. Recommend explicit provider + expiry checks on every protected action; document remaining hardening in production auth note. |
| OAuth client secrets in mobile bundle | High (if present) | **Not present** | Only public client IDs (`EXPO_PUBLIC_*`) are expected. Secrets belong on backend / EAS secrets. |
| Twilio / OTP rate limiting | High | Backend responsibility | Mobile only calls configured base URL. Rate limiting, SMS-pumping protection, and JWT validation live in `backend/`. See backend README. |
| Session persistence after logout | Medium | Implemented | `clearAuthTokens` / `clearLocalCredential` paths exist. |

---

## 2. Local Data Protection

| Finding | Status |
|---------|--------|
| Sensitive tokens in SecureStore (Keychain / Keystore) | Yes |
| SQLite encryption | Not enabled by default (expo-sqlite limitation). Sensitive fields (email, auth provider) are low sensitivity; quit data is user-owned. Document that device lock is the primary protection. |
| App Lock + biometric gate | Implemented (`biometricAuthService`, `AppLockScreen`) |
| Privacy overlay in app switcher | Implemented |

---

## 3. AI Coach Safety

| Finding | Status |
|---------|--------|
| Crisis / self-harm detection | Present and expanded this pass with additional explicit phrases. |
| Response behavior | Directs user to professional help / emergency resources; does not continue coaching as therapy. |
| Claim of medical advice | Disclaimers present in system prompt and UI guidance documents. |
| Guaranteed health outcomes | Not promised in coach replies. |

**Limitation:** Keyword / regex detection is not a clinical mental-health system. It is a safety net only.

---

## 4. Third-party Services & Privacy

| Service | Data shared | Disclosure status |
|---------|-------------|-------------------|
| Google Sign-In | Profile / email when user chooses | Requires owner to complete Privacy Policy with actual entity + contact |
| Facebook Login | Same | Optional; plugin only when App ID set |
| AdMob | Advertising ID / device signals when consent given | UMP consent path present; policy must describe it |
| RevenueCat | Purchase receipts / anonymous app user ID | Documented in monetization docs |
| Twilio Verify | Phone number for OTP | Only when backend configured |
| Optional remote AI endpoint | User messages | Must be disclosed if enabled |

**Privacy policy:** Requirements docs exist. Actual policy page must not invent company legal name, address, or certifications. Mark any missing owner details clearly.

---

## 5. Configuration Hardening

- `app.config.js` blocks production builds that still contain Google test AdMob IDs or missing RevenueCat keys.
- `.env.example` contains only placeholders and explicit warnings against putting secrets in the client.
- No API private keys found in the source tree.

---

## 6. Remaining Owner Actions

1. Complete legal entity details in Privacy Policy and store listings.
2. Configure real AdMob App / unit IDs, RevenueCat public keys, Google / Facebook OAuth clients, and (if used) Twilio Verify backend secrets via EAS Secrets / server env.
3. Enable App Store / Play Data Safety forms consistent with actual data collection.
4. Periodically review crisis-pattern list and local coach replies with a clinical advisor if desired.

---

*No secrets were introduced. All changes preserve offline-first behavior.*

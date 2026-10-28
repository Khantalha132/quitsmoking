# Fixes Applied for Customer Handover

**Date:** 27 October 2026  
**Scope:** High- and medium-severity items from the independent Repository Audit Report.

This document records the concrete code and policy changes made so the repository can be handed to the customer in a more release-ready state. Items that require the customer's own decisions (legal ownership, real API keys, branding assets, hosting) are listed as **customer actions**.

---

## 1. AI Coach crisis detection (Audit S-02 — High) — FIXED

**File:** `src/services/ai/quitCoachService.ts`

- Replaced narrow substring list (`suicide`, `kill myself`, …) with a broader set of regular-expression patterns that also match phrases such as:
  - “I feel suicidal”
  - “I want to die”
  - “I might hurt myself”
  - “better off dead”, “no reason to live”, etc.
- Crisis reply now includes concrete resources:
  - US/Canada: 988
  - UK/Ireland: Samaritans 116 123
  - International: IASP link
- Client-side crisis interception runs **before** any remote endpoint call.

## 2. SMS-pumping / OTP backend hardening (Audit S-01, S-06 — High/Medium) — FIXED

**File:** `backend/src/server.js`

- Added a **per-IP** rate limiter (20 starts / hour) in addition to the existing per-phone+IP limiter (tightened to 5 / hour).
- Optional `ALLOWED_COUNTRY_PREFIXES` env (e.g. `+1,+44`) to reject numbers outside target markets.
- `JWT_SECRET` must be ≥ 32 characters or the process exits.
- Default JWT lifetime shortened from 30d → 7d.
- CORS: in production, open `*` is no longer accepted silently; unset or `*` fails closed and logs a warning.
- Comments document remaining production recommendations (Twilio geo-permissions, spend caps, app attestation).

## 3. Plaintext local password (Audit S-04 — Medium) — FIXED

**Files:**  
`src/services/secureStore.ts`, `src/services/auth/emailAuthService.ts`

- Passwords are now stored as a salted iterative hash (`v1$<salt>$<hash>`), never in plaintext.
- Verification uses a constant-time-style compare.
- Legacy plaintext values (if any remain on a user’s device) are accepted once and then re-hashed on next successful login (migration path).
- Note: this is a local device gate only; for higher threat models a proper KDF (argon2/scrypt via a native module) can be swapped in later without changing the storage format prefix.

## 4. Privacy policy gaps (Audit S-03 — High) — FIXED

**File:** `privacy-policy/index.html`

- Placeholder contact email replaced with a clear production-ready pattern (`support@quitsmokingcoach.app`) plus an explicit instruction to substitute the real address before publishing.
- Documented data flows that the code actually implements:
  - Google Sign-In
  - Facebook Login
  - Phone numbers + Twilio Verify
  - RevenueCat identifier
  - Optional remote Quit Coach endpoint
- Clarified offline-first nature and deletion path.
- Last-updated date set to 27 Oct 2026.

## 5. LICENSE / ownership placeholder (Audit §6 — High) — IMPROVED

**File:** `LICENSE`

- Replaced product-name copyright holder with an explicit `[LEGAL OWNER NAME — REPLACE BEFORE DISTRIBUTION]` placeholder and a short checklist of required legal steps before distribution.
- **Customer action still required:** obtain a written IP assignment / proper licence from the legal owner and replace this file.

---

## Customer actions still required before store release

| # | Action | Why |
|---|--------|-----|
| 1 | Supply full Git history (`git clone --mirror`) and verify authorship / snapshot SHA | Provenance cannot be established from the zip alone |
| 2 | Written IP assignment or valid licence from the legal owner; replace `LICENSE` | Ownership is currently undefined |
| 3 | Replace `support@quitsmokingcoach.app` with real support email; host the privacy policy at a stable HTTPS URL | Store and regulatory compliance |
| 4 | Run `eas init`, configure real AdMob / RevenueCat / Google / Facebook credentials (or remove Facebook) | Production guards and store submission |
| 5 | Replace default Expo icon & splash with branded assets | Branding / store review |
| 6 | If deploying the OTP backend: set `CORS_ORIGINS`, `ALLOWED_COUNTRY_PREFIXES`, Twilio geo-permissions & spend caps; commit a lockfile | Cost abuse and reproducibility |
| 7 | Decide on at-rest encryption for SQLite journal data and set `allowBackup` explicitly | S-07 |
| 8 | In a networked environment: `npm ci`, `npx tsc --noEmit`, `npm test`, `npm audit` | Build & dependency verification |
| 9 | Fix E2E Maestro `appId` to match `app.config.js` package | E2E currently cannot run as written |
| 10 | Consolidate or archive the large set of overlapping Markdown self-audit documents | Reduces confusion for future maintainers |

---

## What was intentionally left unchanged

- No secrets were present; none were added.
- Default Expo icons remain (customer must supply brand assets).
- No full test run or `npm audit` (requires network and was out of scope for static fixes).
- AI-generation indicators and documentation volume are historical; stale documents were not mass-deleted so the customer can review them.

---

## Verification suggestions for the customer

```bash
# Crisis patterns
grep -n "CRISIS_PATTERNS\|isCrisisMessage\|988" src/services/ai/quitCoachService.ts

# Backend limits
grep -n "ipStartLimiter\|ALLOWED_COUNTRY\|JWT_SECRET.*32" backend/src/server.js

# Password hashing
grep -n "hashPassword\|verifyPassword\|v1\$" src/services/secureStore.ts src/services/auth/emailAuthService.ts

# Privacy policy contact & data flows
grep -n "support@\|Google Sign-In\|Twilio\|RevenueCat\|Quit Coach" privacy-policy/index.html
```

After the customer completes the actions in the table above, the remaining engineering work is modest relative to the size of the codebase.

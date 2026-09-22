# GOOGLE PLAY DATA SAFETY — COMPLETION CHECKLIST

Based on direct inspection of the current codebase and dependencies.
Where AdMob/analytics are not yet integrated, this reflects **today's**
state and flags what changes once you follow `ADMOB_SETUP.md`.

**Do not copy this into Play Console verbatim without re-verifying against
whatever SDKs are actually integrated at the time you submit** — the Data
Safety form is a legal declaration to Google and must match your actual
build precisely. Items are marked `VERIFY BEFORE SUBMISSION` where this
project cannot give you a final answer.

## What does the app itself collect? (confirmed by code inspection)

| Data type | Collected? | Where | Shared with third parties? | Leaves device? |
|---|---|---|---|---|
| Name | Yes (optional, user-entered) | `src/services/database/userRepository.ts` | No | No — stored locally only |
| Email | Yes (optional, user-entered) | Same | No | No — stored locally only |
| Health/wellness data (cigarette logs, cravings, journal entries, quit dates) | Yes | SQLite, `src/services/database/*` | No | No — stored locally only |
| Approximate/precise location | **No** — not requested or stored anywhere in the codebase | — | — | — |
| Photos/media/files | **No** | — | — | — |
| Device identifiers | **No** — not explicitly collected by app code today | — | — | — |

**Today, with no AdMob/analytics integrated, this app collects zero data
that leaves the device.** This is a materially different (and much
simpler) Data Safety declaration than what you'll need after adding
AdMob. Re-run this audit after integrating AdMob.

## Once AdMob is integrated (per ADMOB_SETUP.md)

AdMob (via Google Mobile Ads SDK) collects, per Google's own disclosures:

| Data type | Collected by AdMob | Purpose | Shared with Google |
|---|---|---|---|
| Advertising ID | Yes | Ad personalization/measurement | Yes |
| IP address | Yes | Ad serving, fraud prevention | Yes |
| App interactions (ad impressions/clicks) | Yes | Analytics, billing | Yes |
| Device information (model, OS version) | Yes | Ad serving/measurement | Yes |

`VERIFY BEFORE SUBMISSION`: Google periodically updates exactly what
Play Console requires you to declare for AdMob specifically — check
Google's current "Data safety form for AdMob publishers" guidance at
submission time, since this evolves.

## Once analytics is integrated (currently NOT CONFIGURED)

If you later add Firebase Analytics, Amplitude, etc., you must add a new
row per data type that SDK collects. `VERIFY BEFORE SUBMISSION` against
whatever SDK you actually choose — this project makes no assumption
about which analytics provider you'll pick.

## Data safety form — practical checklist

- [ ] Does your app collect or share any of the user data types listed
      in Play Console's form? → For local-only data (name, email, health
      logs): declare as **collected but NOT shared**, since none of it
      leaves the device today.
- [ ] Is data encrypted in transit? → N/A today (no network calls carry
      user data); `VERIFY BEFORE SUBMISSION` once any backend/analytics
      is added.
- [ ] Can users request data deletion? → **Yes** — Settings → "Delete
      Account & All Data" (`app/settings/index.tsx` →
      `handleDeleteAccount`) wipes all local data immediately. Document
      this in your privacy policy and reference it in the Data Safety
      form's deletion-request section.
- [ ] Health data disclosure → Play Console has a specific "Health and
      fitness" data category. This app's cigarette/craving/journal logs
      likely qualify. `VERIFY BEFORE SUBMISSION` — select the "Health
      info" checkbox under the appropriate purpose (App functionality),
      and mark it as NOT shared, since it is local-only today.
- [ ] Advertising ID declaration → Required once AdMob is integrated.
      `VERIFY BEFORE SUBMISSION`.
- [ ] Data collection is optional? → Name/email are explicitly optional
      in this app (onboarding allows "Continue without account" — see
      `app/(onboarding)/account.tsx`). Reflect this in the form.

## Bottom line

Complete the Data Safety form **after**, not before, you've finalized
which third-party SDKs (AdMob at minimum) are actually in your release
build — an inaccurate Data Safety declaration is itself a Play Store
policy violation independent of what the SDKs actually do.

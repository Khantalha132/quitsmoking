# PRIVACY POLICY REQUIREMENTS

This is a **requirements checklist for what your privacy policy must
cover**, based on the app's actual implementation — not a drafted policy
itself, and not legal advice. Have a lawyer review the final policy
before publishing, particularly the sections marked `VERIFY WITH LEGAL
COUNSEL`.

A privacy policy is **mandatory** for Google Play submission regardless
of how little data you collect — you must provide a URL in Play Console.

## What the policy must cover, based on actual app behavior

### Data collection (local-only today)
State plainly that:
- Name and email are optional and collected only if the user chooses to
  enter them (no account is required to use the app).
- Cigarette logs, craving logs, relapse history, journal entries, quit
  plan data, and achievement progress are stored **locally on the user's
  device** via SQLite, and are not transmitted to any server by this app.
- No location data is collected.
- No photos, contacts, or files are accessed.

### Advertising (once AdMob is added — see ADMOB_SETUP.md)
Do NOT write "we do not collect any data" once AdMob is integrated — this
would be false. Instead:
- Disclose that the app displays ads via Google AdMob.
- Disclose that AdMob may collect advertising identifiers, IP address,
  and device/usage information to serve and measure ads.
- Link to Google's privacy policy and, where applicable, its ad
  technology providers list.
- Describe the personalized vs. non-personalized ads choice offered via
  the consent flow (see `ADMOB_PRIVACY_CONSENT.md`).

### Analytics
Currently `NOT CONFIGURED` in this app. If/when you add an analytics
SDK, add a corresponding section naming the provider and what it
collects. Do not describe an analytics section that doesn't match what's
actually integrated.

### Device information
If AdMob or any future SDK collects device model/OS version, disclose
this explicitly.

### Authentication / user account data
- Explain that account creation is optional.
- Explain that, in the current implementation, "signing up" stores name/
  email locally and does not create a real server-side account (no
  backend exists today — see `PROJECT_AUDIT.md`). **If you later wire up
  Firebase/Supabase auth (per `src/services/auth/authService.ts`'s
  pluggable interface), update this section to describe real
  server-side account handling, password storage practice (never store
  plaintext — confirm your chosen provider hashes correctly), and any
  data the backend then holds.**

### Data storage
- State that data is stored locally on-device.
- If cloud sync is added later, state where or with whom (e.g. "Firebase
  Firestore, hosted by Google") and how it's secured.

### Data deletion
- Reference the in-app "Delete Account & All Data" feature (Settings
  screen) as the primary self-service deletion method.
- Provide a contact email as a fallback deletion request channel (Google
  Play requires this even when self-service deletion exists).

### Third-party services
List every SDK actually shipping in your release build. As of this
audit: **none** beyond Expo/React Native framework internals (which do
not themselves transmit user data). Update this list the moment you add
AdMob, analytics, or a backend.

### Children's privacy
State that the app is not directed at children and is not intended for
users under 13 (or the relevant age threshold in your target markets —
`VERIFY WITH LEGAL COUNSEL` on the exact age threshold per jurisdiction,
e.g. 13 in the US under COPPA, 16 in some EU contexts unless a country
has lowered it).

### Contact information
Provide a real, monitored support email address (see `GOOGLE_PLAY_DEPLOYMENT.md` — this is also required directly in Play Console, separate from the policy itself).

## Where to host the policy

You need a **public, stable URL** — Play Console requires this. Options:
- A simple static page on any web host you control
- A free option: a GitHub Pages page, or a Google Sites page
- Must not require login to view

## What NOT to do

- Do not claim "we don't collect any data" if AdMob, analytics, or any
  third-party SDK is integrated — this is a common and easily-detected
  policy violation.
- Do not copy a generic privacy policy template without editing it to
  match what this specific app actually does — Google's review process
  (and app stores in general) increasingly cross-checks policy claims
  against actual SDK behavior detected in your binary.

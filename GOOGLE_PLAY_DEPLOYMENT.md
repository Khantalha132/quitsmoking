# GOOGLE PLAY DEPLOYMENT — COMPLETE GUIDE

## Step 1 — Create a Google Play Developer account

Go to https://play.google.com/console/signup → sign in with the Google
account you want to own this app → pay the one-time $25 USD registration
fee → complete identity verification (can take up to 48 hours, sometimes
longer). Do this **early** — it's the single longest-lead-time item in
this entire process.

## Step 2 — Create the application in Play Console

Play Console → **Create app** → enter:
- App name: `Quit Smoking Coach` (or your final chosen title, ≤30 chars)
- Default language
- App or game: **App**
- Free or paid: **Free** (per project brief — monetized via AdMob, not
  a paid download)
- Declarations checkboxes (Play policies, US export laws) — read and
  accept.

## Step 3 — Configure store listing basics

Play Console → your app → **Store presence → Main store listing**:
- App name, short description, full description → use `PLAY_STORE_LISTING.md`
- Category → **Health & Fitness**
- Tags → see keyword list in `PLAY_STORE_LISTING.md`
- Contact details → support email (required), website (optional), phone
  (optional)

## Step 4 — Prepare and upload assets

Per `STORE_ASSETS_CHECKLIST.md`:
- App icon
- Feature graphic
- Phone screenshots (min 2, recommend all 8 from `PLAY_STORE_LISTING.md`)
- Privacy policy URL (see `PRIVACY_POLICY_REQUIREMENTS.md` — must be a
  live, public URL before you can submit for review)

## Step 5 — Create a signed Android App Bundle

This project uses **Expo + EAS Build**, not raw Gradle commands — do
NOT run generic `./gradlew bundleRelease` commands, since there is no
committed `android/` folder for Gradle to act on directly (see
`PROJECT_AUDIT.md`).

```bash
npm install -g eas-cli        # one-time, if not already installed
eas login
eas init                       # one-time — creates your EAS project, updates app.json's projectId
eas build --platform android --profile production
```

On first run, EAS will offer to generate and securely manage your
Android keystore — accept this (see `ANDROID_SIGNING.md` for the full
explanation). The build runs in Expo's cloud and, when complete, gives
you a download link to a signed `.aab` file.

## Step 6 — Upload to Play Console

Play Console → your app → **Release → Testing → Internal testing** (start
here, not straight to production) → **Create new release** → upload the
`.aab` from Step 5 → add release notes → **Save → Review release →
Start rollout to Internal testing**.

Add yourself (and any other testers) by email under **Testers** for the
internal testing track, and actually install and use the app from the
Play Store internal testing link before promoting further.

## Step 7 — Promote through testing tracks

Recommended path: **Internal testing → Closed testing (optional) → Open
testing (optional) → Production.** Google increasingly expects new
developer accounts to demonstrate some testing history before production
access is fully unlocked — closed testing with a small group for at
least a few days is good practice and, for newer developer accounts, may
be required by Google's evolving policy (`VERIFY IN PLAY CONSOLE` at
submission time, since these requirements have changed over time).

## Step 8 — Complete required Play Console sections before production release

Play Console will block production rollout until these are complete:
- **App content** → Privacy policy URL, Ads declaration (declare "Yes,
  my app contains ads" once AdMob is live), Content rating questionnaire,
  Target audience, Data safety form (see `PLAY_STORE_DATA_SAFETY.md`),
  Government apps declaration (No), COVID-19 contact tracing (No).
- **Store settings** → App category, contact details.

## Step 9 — Submit for review and roll out to production

Play Console → **Release → Production → Create new release** → upload
(or promote from a prior track) your reviewed `.aab` → **Review release**
→ **Start rollout to Production**. Review typically takes a few hours to
a few days for a new app; first-time app review can occasionally take
longer.

## Alternative: automated submission via EAS Submit

Once you have a Google Cloud service account with Play Console API
access (Play Console → **Setup → API access**), you can automate Step 6:
```bash
eas submit --platform android
```
This requires `google-service-account.json` (already referenced as a
gitignored path in `eas.json` — you must generate and place this file
yourself; it is never included in the repo). Manual upload via Step 6 is
simpler for a first release and does not require this setup.

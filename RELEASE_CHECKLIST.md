# RELEASE CHECKLIST

Work through this in order before every production rollout. Items marked
**(gap today)** are confirmed-missing per `PROJECT_AUDIT.md` and must be
completed before this checklist can be fully ticked for a first release.

## Configuration
- [ ] Production environment configured (`.env` values or EAS
      Environment Variables set for the `production` profile)
- [ ] No development API keys present in the build
- [ ] No test AdMob IDs present in the production build — real ad unit
      IDs set **(gap today — AdMob not yet integrated, see `ADMOB_SETUP.md`)**
- [ ] No debug logging containing sensitive information (`grep -rn
      "console.log" src/ app/` and review each match before release)
- [ ] Android package name / iOS bundle ID changed from the
      `com.yourcompany.quitsmokingcoach` placeholder **(gap today)**
- [ ] `eas.json` submit credentials filled in (or you're using manual
      Play Console upload instead of `eas submit`) **(gap today —
      currently placeholder values)**

## Assets
- [ ] App icon configured with real branding (currently Expo placeholder
      — **gap today**, see `STORE_ASSETS_CHECKLIST.md`)
- [ ] Splash screen configured with real branding (currently placeholder
      — **gap today**)
- [ ] Feature graphic created **(gap today — does not exist yet)**
- [ ] Screenshots created **(gap today — does not exist yet)**

## Versioning
- [ ] Version number (`app.json` → `expo.version`) updated per
      `VERSIONING.md`
- [ ] Release notes written for this version

## Legal / Store Requirements
- [ ] Privacy policy written and hosted at a public URL **(gap today —
      does not exist yet, see `PRIVACY_POLICY_REQUIREMENTS.md`)**
- [ ] Data Safety form completed in Play Console, verified against
      actual SDKs in the build (see `PLAY_STORE_DATA_SAFETY.md`)
- [ ] Content rating questionnaire completed
- [ ] Ads declaration set correctly ("Yes" once AdMob ships)
- [ ] Target audience set to general/adult, not "Designed for Families"

## Monetization
- [ ] AdMob SDK integrated **(gap today, see `ADMOB_SETUP.md`)**
- [ ] Ads tested with Google test IDs on a real device
- [ ] Ads verified working with real IDs on an internal-testing build
      before production rollout
- [ ] Consent flow (Google UMP) implemented and tested for an EEA-region
      simulated user **(gap today)**

## Functional
- [ ] Notifications tested on a real device (permission prompt,
      scheduling, reboot survival)
- [ ] Offline mode tested (Airplane Mode, full feature set)
- [ ] `npm run typecheck` passes with zero errors (verified clean at
      handover — re-verify before this release)
- [ ] `npm test` passes (40/40 unit tests verified at handover —
      re-verify before this release)
- [ ] Full manual pass of `QA_TEST_PLAN.md`'s Functional Testing section

## Build
- [ ] Android release build (`.aab`) generated via `eas build --profile
      production --platform android`
- [ ] Build installed and tested on a real device (via a `preview`
      profile `.apk` build with identical code, since `.aab` isn't
      directly installable — see `PRODUCTION_BUILD.md`)

## Google Play Console
- [ ] Store listing completed (title, descriptions, category — see
      `PLAY_STORE_LISTING.md`)
- [ ] Internal testing track completed with at least one real
      install-and-use pass
- [ ] Closed testing completed if required for your developer account
      tier (`VERIFY IN PLAY CONSOLE`)
- [ ] Production release reviewed one final time before "Start rollout
      to Production"

## Post-launch (do immediately after going live)
- [ ] Verify the app is actually visible/installable from the Play
      Store listing URL
- [ ] Verify AdMob is serving real ads and impressions are appearing in
      the AdMob dashboard within 24–48 hours
- [ ] Monitor Play Console's pre-launch report / crash dashboard for the
      first few days

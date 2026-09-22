# DOCUMENTATION INDEX

Every document in this handover package, and when to reach for it.

| Document | Purpose | Read this when... |
|---|---|---|
| `README.md` | Project starting point | Always start here |
| `PROJECT_AUDIT.md` | Full audit of what's actually built, configured, and missing | You need ground truth before making any decision |
| `SETUP_GUIDE.md` | Fresh-machine setup, Windows-focused | You're setting up the project for the first time |
| `.env.example` | Every environment variable, documented | You're configuring `.env` for the first time |
| `ANDROID_SETUP.md` | Android Studio / SDK / emulator setup | You want local Android development, not just EAS cloud builds |
| `DEVELOPMENT_GUIDE.md` | Day-to-day dev commands and troubleshooting | You're actively developing/debugging |
| `ANDROID_PACKAGE_CONFIG.md` | Application ID, versioning, permissions | You're preparing the app's Android identity before release |
| `GOOGLE_PLAY_DEPLOYMENT.md` | Full Play Console walkthrough, account to rollout | You're publishing to Google Play |
| `ANDROID_SIGNING.md` | Keystore / app signing explained | You're producing your first production build |
| `ADMOB_SETUP.md` | Complete AdMob integration guide (currently not integrated) | You're adding monetization — do this early |
| `AD_PLACEMENT_STRATEGY.md` | Exactly where ads should and shouldn't appear | Right after `ADMOB_SETUP.md`, before writing ad-rendering code |
| `ADMOB_PRIVACY_CONSENT.md` | GDPR/US state/consent requirements for ads | Same time as AdMob integration — not an afterthought |
| `PLAY_STORE_DATA_SAFETY.md` | Data Safety form checklist | You're filling out Play Console's Data Safety section |
| `PRIVACY_POLICY_REQUIREMENTS.md` | What your privacy policy must cover | You're drafting/hosting your privacy policy (required before submission) |
| `HEALTH_DISCLAIMER_REQUIREMENTS.md` | Medical/wellness disclaimer requirements | You're writing any marketing copy or touching health-related in-app text |
| `PLAY_STORE_LISTING.md` | Title, descriptions, screenshot text (drafted) | You're filling in the Play Console store listing |
| `STORE_ASSETS_CHECKLIST.md` | Every required graphic asset, spec'd | You're commissioning/creating icons, screenshots, feature graphic |
| `QA_TEST_PLAN.md` | Full manual + automated test plan | Before every release, and after any significant change |
| `RELEASE_CHECKLIST.md` | Ordered, checkbox pre-release checklist | Immediately before every production rollout |
| `TROUBLESHOOTING.md` | Fixes for likely problems across the whole stack | Something's broken |
| `PRODUCTION_BUILD.md` | EAS build profiles and exact commands | You're producing a build for testing or release |
| `VERSIONING.md` | Version name/code strategy | You're bumping the version for a new release |
| `SECURITY.md` | Secret-scan results and ongoing security practices | Before every release, and when handling any credential |
| `BACKUP_AND_RECOVERY.md` | How to back up code, credentials, and accounts safely | Immediately after receiving this project, and periodically after |
| `MONETIZATION.md` | Revenue model detail and how to measure performance | Planning monetization strategy beyond initial AdMob setup |
| `USER_ACQUISITION.md` | Marketing/ASO strategy for target markets | Planning how to actually get users once live |

## Suggested reading order for a first-time solo developer

1. `README.md`
2. `PROJECT_AUDIT.md` — understand what you actually have
3. `SETUP_GUIDE.md` → get it running locally
4. `BACKUP_AND_RECOVERY.md` → push to your own git remote immediately
5. `ANDROID_PACKAGE_CONFIG.md` → change the placeholder package name
6. `ADMOB_SETUP.md` + `AD_PLACEMENT_STRATEGY.md` + `ADMOB_PRIVACY_CONSENT.md` → add monetization
7. `PRIVACY_POLICY_REQUIREMENTS.md` → write and host your policy
8. `STORE_ASSETS_CHECKLIST.md` → produce real icons/screenshots
9. `PRODUCTION_BUILD.md` → produce your first real build
10. `QA_TEST_PLAN.md` → test it properly
11. `GOOGLE_PLAY_DEPLOYMENT.md` + `PLAY_STORE_LISTING.md` + `PLAY_STORE_DATA_SAFETY.md` → publish
12. `RELEASE_CHECKLIST.md` → final gate before every rollout, this one and every future one

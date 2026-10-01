# Documentation index

Start with **[README.md](README.md)**, then the **docs/** folder.

## Essential (curated)

| Document | Description |
|----------|-------------|
| [README.md](README.md) | Product overview, quick start, structure |
| [docs/SETUP.md](docs/SETUP.md) | Install, Expo Go, EAS, backend |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design |
| [docs/CONFIGURATION.md](docs/CONFIGURATION.md) | Environment variables |
| [docs/USER_JOURNEY.md](docs/USER_JOURNEY.md) | End-to-end product flows |
| [PRODUCT_STATUS.md](PRODUCT_STATUS.md) | Done vs external configuration |
| [PRODUCTION_BUILD.md](PRODUCTION_BUILD.md) | EAS Build profiles & commands |
| [RUN_AND_MONETIZE.md](RUN_AND_MONETIZE.md) | AdMob + RevenueCat go-live |
| [AUTH_PRODUCTION_SETUP.md](AUTH_PRODUCTION_SETUP.md) | Twilio Verify OTP |
| [backend/README.md](backend/README.md) | Auth API runbook |
| [BIOMETRIC_AUTH.md](BIOMETRIC_AUTH.md) | App Lock, grace, privacy overlay |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | Common failures |
| [SECURITY.md](SECURITY.md) | Security practices |
| [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) | Pre-release gate |

## Platform & store

| Document | Description |
|----------|-------------|
| [ANDROID_SETUP.md](ANDROID_SETUP.md) | Local SDK / emulator |
| [ANDROID_PACKAGE_CONFIG.md](ANDROID_PACKAGE_CONFIG.md) | Package name, permissions |
| [ANDROID_SIGNING.md](ANDROID_SIGNING.md) | Keystore / Play App Signing |
| [GOOGLE_PLAY_DEPLOYMENT.md](GOOGLE_PLAY_DEPLOYMENT.md) | Play Console walkthrough |
| [PLAY_STORE_LISTING.md](PLAY_STORE_LISTING.md) | Listing copy drafts |
| [PLAY_STORE_DATA_SAFETY.md](PLAY_STORE_DATA_SAFETY.md) | Data Safety form |
| [STORE_ASSETS_CHECKLIST.md](STORE_ASSETS_CHECKLIST.md) | Icons & screenshots |
| [VERSIONING.md](VERSIONING.md) | Version name / code |

## Monetization & ads

| Document | Description |
|----------|-------------|
| [MONETIZATION.md](MONETIZATION.md) | Revenue model |
| [MONETIZATION_PRODUCTION_SETUP.md](MONETIZATION_PRODUCTION_SETUP.md) | Production monetization |
| [ADMOB_SETUP.md](ADMOB_SETUP.md) | AdMob account & units *(implementation is in code; use with RUN_AND_MONETIZE)* |
| [AD_PLACEMENT_STRATEGY.md](AD_PLACEMENT_STRATEGY.md) | Where ads may appear |
| [ADMOB_PRIVACY_CONSENT.md](ADMOB_PRIVACY_CONSENT.md) | Consent / UMP |
| [PAYMENTS_AND_USER_GROWTH.md](PAYMENTS_AND_USER_GROWTH.md) | Payments & growth notes |

## Compliance & quality

| Document | Description |
|----------|-------------|
| [PRIVACY_POLICY_REQUIREMENTS.md](PRIVACY_POLICY_REQUIREMENTS.md) | Privacy policy content |
| [HEALTH_DISCLAIMER_REQUIREMENTS.md](HEALTH_DISCLAIMER_REQUIREMENTS.md) | Wellness disclaimer |
| [QA_TEST_PLAN.md](QA_TEST_PLAN.md) | Manual + automated testing |
| [USER_ACQUISITION.md](USER_ACQUISITION.md) | ASO / acquisition ideas |
| [BACKUP_AND_RECOVERY.md](BACKUP_AND_RECOVERY.md) | Backups |

## Historical / supplementary

Older audit notes may lag the code. Prefer **PRODUCT_STATUS.md** and **docs/** for current truth.

| Document | Note |
|----------|------|
| [PROJECT_AUDIT.md](PROJECT_AUDIT.md) | Original audit — verify against code |
| [PRODUCTION_READY.md](PRODUCTION_READY.md) | Readiness notes |
| [PREMIUM_AND_UX_UPDATE.md](PREMIUM_AND_UX_UPDATE.md) | Premium UX notes |
| [CURRENT_FIXES.md](CURRENT_FIXES.md) / [FIXES.md](FIXES.md) | Fix logs |
| [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) | Day-to-day commands |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Legacy setup (prefer docs/SETUP.md) |
| [NOTIFICATION_FIX.md](NOTIFICATION_FIX.md) | Notification notes |

## Suggested reading order

1. README.md  
2. docs/SETUP.md  
3. docs/USER_JOURNEY.md  
4. docs/ARCHITECTURE.md  
5. docs/CONFIGURATION.md  
6. PRODUCT_STATUS.md  
7. PRODUCTION_BUILD.md + RUN_AND_MONETIZE.md  
8. AUTH_PRODUCTION_SETUP.md (if using SMS)  
9. RELEASE_CHECKLIST.md before shipping  

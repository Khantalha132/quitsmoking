# Repository Audit Report — Quit Smoking Coach (`quitsmoking`)

| | |
|---|---|
| **Audit date** | 27 October 2026 |
| **Artifact audited** | `quitsmoking-main_1.zip` (893,366 bytes) |
| **SHA-256 of archive** | `41ca9615c04d9e53322c4d9a799b952d6969577f9ee7d1e2a9a04be55edba68a` |
| **Snapshot identifier** | The archive comment holds `43b2049427a3d538d20f32c5964b61bb37bd0a0a`, a 40-hex string in the format of a Git commit SHA (not verifiable offline) |
| **Audit type** | Read-only static review. No application code was executed, no dependencies were installed, no existing file was modified |
| **Auditor's note** | This is a technical review, not legal advice. Items in the licensing and ownership section should be confirmed by qualified counsel |

---

## 1. Executive Summary

**What it is.** An offline-first mobile app (Expo / React Native / TypeScript) that helps users quit smoking. It offers a quit-date tracker, craving mode, journal, goals, achievements and health milestones. It is monetised through AdMob ads for free users and a one-time US$4.99 "lifetime Premium" purchase through RevenueCat. An optional Node/Express backend sends SMS one-time codes through Twilio Verify.

**Overall assessment.** The repository is a well-organised, readable MVP-stage codebase of about 10,300 original lines of production code. It has good separation of concerns, parameterised SQL, secure-storage use for tokens, and production-build guards that block test ad IDs. **It is not release-ready, and several claims made about it inside the repository are unreliable.**

**Headline findings**

1. **Git history cannot be assessed.** The archive contains no `.git` directory, so commit authenticity, contributors, timeline and authorship **could not be verified**. This is the largest gap in the evaluation.
2. **Strong indicators of AI-assisted generation.** The repository's own documents describe iterative regeneration ("re-packaged", "v5 → patched", "the previous zip guessed Expo patch versions that do not exist"). Code comments cite a "PRD" that is not in the repo, and the self-audit documents were evidently written by an agent in a sandbox. No human author is identifiable anywhere. This is an indicator, not proof.
3. **Ownership is undefined.** The `LICENSE` names the product ("Quit Smoking Coach") as copyright holder, not a person or company, and instructs the reader to replace it before distribution. There is no author, repository URL or license field in either `package.json`.
4. **Compliance exposure.** The privacy policy still contains a placeholder contact email. It also omits data flows the code actually implements (Google and Facebook sign-in, phone numbers sent to Twilio, an optional remote AI-coach endpoint). The app is a health-adjacent product that embeds an ads SDK and the Facebook SDK.
5. **Security.** No hard-coded secrets were found. There are no critical vulnerabilities in the client. Material issues are: plaintext local password storage, an SMS-pumping/abuse exposure in the OTP backend, and a crisis-detection gap in the AI coach (for example "I feel suicidal" and "I want to die" are not detected).
6. **Repository documents contradict the code.** `PROJECT_AUDIT.md` says AdMob and a backend are absent, and counts 40 unit tests; the code has both AdMob and a backend, and 66 unit tests. Several documents give different Expo, React Native and package-ID values. Treat the repo's own "production ready" statements as unverified.

**Recommendation: CONDITIONAL / DO NOT ACCEPT AS-IS.** Usable as a prototype or starting foundation. Before acquisition, hand-over acceptance or publication: (a) obtain the full Git history and verify authorship, (b) obtain a written IP assignment or proper license, (c) fix the High-rated items in §8, and (d) complete the build-readiness checklist in §11. See §13.

---

## 2. Metrics Summary

| Metric | Value | Notes |
|---|---|---|
| Project | Quit Smoking Coach v1.0.0 | `private: true`, not published to npm |
| Total files in archive | 247 entries (incl. directories) | No `.git`, no `node_modules` |
| Source files (ts/tsx/js) | 124 | `app/`, `src/`, `backend/`, `tests/` |
| **Production code LOC** (non-blank) | **10,632** | `app/` 3,516 · `src/` 6,933 · `backend/` 183 |
| Exact-duplicate code removed | −288 | `adMobService.native.ts` and `BannerAd.native.tsx` are byte-identical to their non-suffixed twins |
| **Original production LOC (de-duplicated)** | **≈ 10,344** | Excludes dependencies, lockfile, generated files, tests, docs |
| Test code LOC | 801 | ≈ 7.7% of original production LOC |
| Config / E2E / HTML / CSS LOC | 253 + 81 | `app.config.js`, babel, metro, jest, tailwind; Maestro YAML; privacy page |
| Markdown documentation | 50 files · 4,108 lines · ≈ 24,300 words | ≈ 39% of production LOC |
| Comment density (code) | 517 comment lines (≈ 4.9% of non-blank LOC) | Moderate |
| Direct dependencies | 36 runtime + 9 dev (app); 6 (backend) | Backend has **no lockfile** |
| Locked packages (app) | 965 (all `registry.npmjs.org`, all with integrity hashes) | `lockfileVersion 3` |
| Unit tests (static count) | 9 suites · 66 cases | **Not executed** |
| Integration tests (static count) | 5 suites · 13 cases | **Not executed**; need Node ≥ 22.5 |
| E2E flows | 4 Maestro YAML | Reference a non-matching app ID (see F-12) |
| TypeScript strictness | `strict: true`; 21 uses of `any`; 0 `@ts-ignore` | |
| TODO / FIXME / `console.*` | 0 / 0 | Unusually clean for 124 files |
| Secrets found | **0** | Pattern scan across all text files |
| Git commits / contributors | **Unknown** | No `.git` directory supplied |

**LOC by layer (non-blank lines):**

| Layer | LOC |
|---|---|
| `app/` (screens, routing) | 3,516 |
| `src/services/` | 3,883 |
| `src/components/` | 1,951 |
| `src/utils/` | 319 |
| `src/constants/` | 262 |
| `src/types/` | 174 |
| `src/theme/` | 153 |
| `src/hooks/` | 102 |
| `src/features/` | 89 |
| `backend/src/` | 183 |

**Method.** Non-blank lines in `*.ts`, `*.tsx`, `*.js` under `app/`, `src/`, `backend/`. Excluded: `node_modules` (absent), `package-lock.json`, binary assets, Markdown, tests and root config files. No vendored third-party source code, minified bundles or generated code were found in the archive.

---

## 3. Project Purpose, Stack and Features

**Purpose.** Smoking-cessation companion that makes progress measurable and offers craving support.

**Stack**

| Layer | Technology (from `package.json` / lockfile) |
|---|---|
| Framework | Expo SDK ~57 (managed workflow), React Native 0.86.3, React 19.2.3 |
| Language | TypeScript ~6.0.3 (strict) |
| Navigation | Expo Router ~57 (file-based, typed routes) |
| Styling | NativeWind 4 + Tailwind 3.4, custom token theme |
| Local data | `expo-sqlite` (schema version 5, hand-written migrations), `expo-secure-store` for tokens |
| Auth | Google Sign-In, Facebook SDK, device-local email/password, optional SMS OTP via Twilio Verify backend |
| Monetisation | `react-native-google-mobile-ads` (AdMob, UMP consent), `react-native-purchases` (RevenueCat) |
| Backend (optional) | Node (ESM) + Express 4, `twilio`, `jsonwebtoken`, `express-rate-limit`, `cors`, `dotenv` |
| Build | EAS Build (`development`, `preview`, `production` profiles) |
| Tests | Jest 29 + ts-jest (unit), jest-expo (integration), Maestro (E2E) |

**Features implemented (code present).** Onboarding (profile, motivations, quit date, guest or account); home dashboard with live smoke-free timer and savings; craving mode (breathing, countdown, intensity); cigarette and relapse logging; journal with mood and tags; goals CRUD; achievements and levels; health-milestone timeline; local notifications; biometric/device-credential App Lock and privacy overlay; JSON data export; "Quit Coach" (local rule-based replies, optional remote endpoint, Premium-gated); settings with reset and delete-all-data.

**Client-side only.** There is no cloud sync. `cloud_sync` appears in a Premium-feature constant but is not implemented.

---

## 4. Git History, Commit Authenticity and Contributors

**Status: NOT ASSESSABLE from the supplied artifact.**

- The archive has no `.git` directory (0 matching entries).
- Every entry carries the same timestamp (2026-10-17 11:53), so file times give no development timeline.
- The directory name (`quitsmoking-main`) and the SHA-bearing archive comment are consistent with a GitHub "Download ZIP" of the `main` branch. This is an inference.
- No `AUTHORS`, `CODEOWNERS`, `CONTRIBUTORS`, `author`, `repository` or `bugs` field exists anywhere.
- An older self-audit in the repo (`PROJECT_AUDIT.md`) says a local Git repository "has no commits yet". That statement predates the snapshot and cannot be confirmed.

**Consequences.** Commit authenticity, authorship, contributor count, commit cadence, signed commits, force-pushes and history rewriting are all unverified. Any claim that specific individuals wrote this code cannot be supported by this artifact.

**To complete this part of the audit**, run on a full clone (read-only commands):

```bash
git clone --mirror <repo-url> repo.git && cd repo.git
git rev-parse 43b2049427a3d538d20f32c5964b61bb37bd0a0a      # confirm snapshot commit exists
git shortlog -sne --all                                       # contributors
git log --all --reverse --format='%H|%an|%ae|%cn|%ad|%G?|%s' --date=iso > history.txt
git log --reverse --stat --format='%h %an %ad' | head -80     # look for one giant initial commit
git log --format='%ad' --date=format:%Y-%m-%d | sort | uniq -c   # activity bursts
git count-objects -vH && git fsck --full                      # integrity
```

Things to look for: a single large initial commit containing the whole project, author and committer mismatches, identical timestamps across many commits, generic or bot-like author identities, and a history that starts after the documents describe the work as complete.

---

## 5. Code Originality, Templates and AI-Generation Indicators

### 5.1 Templates and copied material

| Item | Finding |
|---|---|
| Project scaffold | Standard Expo / `create-expo-app` structure and `expo/tsconfig.base`. Normal and low risk |
| App icons / splash | **Default Expo template artwork.** `assets/icon.png` was visually confirmed as the stock Expo blue-chevron logo, and `assets/README.md` says these are `create-expo-app` placeholders. Android icon layers are 512×512 (background, foreground) and 432×432 (monochrome), against the 1024×1024 spec in the same README. Shipping the Expo logo as the store icon is a branding and store-review risk |
| Vendored third-party code | None found |
| Copied code blocks | No verbatim copied open-source blocks identified by inspection. A similarity search against public code was **not possible** offline |
| Duplication | `adMobService.ts` ≡ `adMobService.native.ts` and `BannerAd.tsx` ≡ `BannerAd.native.tsx` (byte-identical) |
| Health content | `healthMilestones.ts` says it follows "commonly cited public-health … timelines" without naming sources. Verify wording and attribution before store submission |

### 5.2 AI-generation indicators

Assessment: **moderate-to-high likelihood that substantial portions were produced by an AI coding assistant, with iterative human prompting.** None of the evidence is conclusive, and no tool name (Claude, ChatGPT, Copilot, etc.) appears anywhere in the repo.

| # | Evidence | Where |
|---|---|---|
| 1 | Fix logs describing regeneration: "Fixes (re-packaged)", "Current fixes (v5 → patched)", "What changed vs original zip" | `FIXES.md`, `CURRENT_FIXES.md`, `AUDIT_FIXES.md` |
| 2 | "The previous zip guessed Expo patch versions that **do not exist** on npm" (guessed or hallucinated version numbers in an earlier iteration) | `FIXES.md` |
| 3 | Code comments cite "PRD section 10/14" and "PRD 17/24", a requirements document that is not in the repository | `src/constants/content.ts`, `src/services/export/dataExportService.ts` |
| 4 | Self-audit prose written from a sandbox viewpoint: "verified via `node --version`", "this environment cannot render RN natively", "as delivered", "handover brief" | `PROJECT_AUDIT.md` |
| 5 | Documentation volume: 50 Markdown files and about 24,000 words for about 10,300 LOC, with heavy overlap (three separate "fixes" files; multiple production-readiness and checklist documents) | repo root |
| 6 | Self-audit documents that contradict the current code, typical of staged generation passes (see §10) | `PROJECT_AUDIT.md` vs code |
| 7 | Uniform style; 0 TODO/FIXME, 0 `console.*` and 0 `@ts-ignore` across 124 files | `app/`, `src/` |
| 8 | Redundant defensive code that looks patched rather than designed, e.g. `isFeatureGated("advanced_analytics", false)` always evaluates true | `app/(tabs)/progress.tsx:102` |
| 9 | Boilerplate `LICENSE` text: "provided as a commercial product deliverable. Replace this file…" | `LICENSE` |
| 10 | Windows-style paths in fix instructions (`D:\quitsmoking`, `rmdir /s /q`) show iteration on the owner's machine, which is consistent with a human prompting a tool | `FIXES.md` |

**Why this matters.** It affects (a) how much weight to place on the code as evidence of an individual's engineering skill, (b) copyright and ownership (§6), and (c) maintainability by someone who did not direct the generation.

---

## 6. Licensing and Ownership

*Not legal advice.*

| Area | Finding | Risk |
|---|---|---|
| Project license | `LICENSE` is "All rights reserved" with holder "Quit Smoking Coach" (a product name, not a legal person) and an instruction to replace it before distribution. There is no `license` field in either `package.json` | **High** |
| Authorship / assignment | No named author, employer or contributor agreement. Origin cannot be established without Git history | **High** |
| AI-assisted code | Copyright protection and ownership of AI-generated output vary by jurisdiction and generally depend on human authorship and contribution. Tool terms of service also matter. Counsel should confirm | Medium |
| Open-source dependencies | 965 locked packages: MIT 803 · ISC 55 · BSD 45 · Apache-2.0 19+ · MPL-2.0 23 · others. No GPL/AGPL found in lockfile metadata | Low |
| MPL-2.0 | `lightningcss` and its platform binaries (via NativeWind / css-interop). File-level copyleft, used as build tooling and normally compatible with proprietary apps | Low |
| Other notable licenses | `caniuse-lite` CC-BY-4.0 (data, build-time); `argparse` Python-2.0; `exit@0.1.2` (dev-only) has **no license field in lockfile metadata**: verify manually | Low |
| Third-party service terms | Google AdMob, RevenueCat, Twilio, Google Sign-In and Facebook SDK each impose terms and data policies. Meta and Google Play policies on health-related data should be reviewed for an ads-plus-Facebook-SDK health app | Medium |
| Brand assets | Expo default logo used as app icon (see §5.1) | Medium |
| Attribution | No `NOTICE` or third-party license file for the shipped app. Most dependencies require license notices in distributed binaries | Low–Medium |

---

## 7. Architecture and Code Quality

**Strengths (verified in code)**

- Clean layering: screens (`app/`) → hooks → services and repositories → pure utilities. Types are centralised in `src/types/models.ts`.
- SQL is parameterised. The six places that interpolate into SQL use fixed column fragments, an allow-listed table list, or a regex-checked identifier. **No injection path found.**
- DB initialisation is memoised to avoid concurrent open and migration races. Migrations are versioned (`user_version`) with column-exists guards.
- Tokens use `expo-secure-store`, not AsyncStorage or SQLite. The JWT is only decoded client-side for expiry.
- `app.config.js` fails production builds if Google test AdMob IDs, missing ad-unit IDs, or a missing RevenueCat key are detected.
- The local-preview billing provider is disabled when `APP_ENV=production`.
- Expo-Go-safe lazy loading of native modules (`require` inside try/catch) with `.web` stubs.
- Backend pins JWT algorithm to HS256, limits body size to 32 kB, hides provider error details outside development, and has rate limiting.

**Weaknesses**

- Duplicate files (§5.1) and a dead or redundant gate (`isFeatureGated(..., false)`).
- Unimplemented or unenforced concepts retained as constants: `cloud_sync`, `FREE_JOURNAL_ENTRY_LIMIT` (never enforced, per `AUDIT_FIXES.md` and a code search), and an `unlimited_journal` Premium feature that is not actually gated.
- Premium gating is client-side only (acceptable for local-only features; a limitation if features ever move server-side).
- `any` used in 21 places, mostly for lazily required native modules.
- Test coverage is narrow: unit tests cover pure utilities and constants only; no tests for auth, billing, ads, notifications, the AI coach, screens or the backend. `jest.config.js` collects coverage only from `src/utils` and `src/constants`.
- `.npmrc` sets `legacy-peer-deps=true`, which can hide peer-dependency conflicts.
- The very new stack (Expo 57, RN 0.86, TypeScript 6) could not be verified against live registries or build-tested here.

---

## 8. Security Findings

No secrets were found (regex scan for Google, AWS, Twilio, Stripe-style, GitHub and Facebook token formats and private-key headers across all text files except the lockfile; `.env` absent; only blank `.env.example` files). `.gitignore` covers `.env`, keystores and service-account files. The Google AdMob IDs in the code are Google's public sample IDs.

| ID | Severity | Finding | Evidence | Recommendation |
|---|---|---|---|---|
| S-01 | **High** (if backend is deployed publicly) | **SMS-pumping / cost-abuse exposure.** The OTP start limiter is keyed by `IP + phone`, so one IP can request codes for unlimited different numbers (8 per hour per number). No per-IP or global cap, no bot or app attestation, no destination-country allow-list | `backend/src/server.js` (`startLimiter.keyGenerator`) | Add per-IP and global limits, country allow-list, Twilio geo-permissions and spend caps, and app attestation or CAPTCHA |
| S-02 | **High** | **AI-coach crisis detection gap.** Substring list (`suicide`, `kill myself`, `self-harm`, `end my life`, `overdose`) does **not** match "I feel suicidal", "I want to die" or "I might hurt myself" (verified by test string). The crisis reply gives no hotline or region-specific resource. This is a health-support context | `src/services/ai/quitCoachService.ts` | Broader pattern set (or classifier), localised crisis resources, review by a clinical or safety advisor |
| S-03 | **High** (store/regulatory) | **Privacy policy placeholder and gaps** (see §9) | `privacy-policy/index.html` | Replace placeholder, document all data flows, align with Play Data Safety |
| S-04 | Medium | **Plaintext password** stored in SecureStore and compared with `!==`. Acknowledged as "Not changed" in `AUDIT_FIXES.md`. "Login" is a local convenience gate only, and the session token is the predictable string `local-session-<userId>` | `src/services/secureStore.ts`, `auth/emailAuthService.ts` | Store a salted slow hash (e.g. PBKDF2/scrypt via a vetted library), or drop the password feature and rely on device biometrics |
| S-05 | Medium | **Optional remote coach endpoint is unauthenticated** and the client supplies the system prompt. If deployed as written, anyone who finds the URL can use it as an open LLM proxy or override the system prompt. User messages (potentially sensitive health data) travel to it | `quitCoachService.ts` (`fetch(remoteCoachEndpoint …)`) | Authenticate requests, fix the system prompt server-side, add rate limits, disclose in privacy policy |
| S-06 | Medium | **OTP backend hardening:** `CORS_ORIGINS` defaults to `*`; no `JWT_SECRET` strength check; 30-day JWT that `/auth/session/refresh` can renew indefinitely (no revocation or device binding); no `helmet`; no lockfile for reproducible installs; documented dev setup uses plain `http://` | `backend/src/server.js`, `backend/README.md` | Restrict CORS, enforce secret length, shorten token life with revocable refresh, enforce TLS, commit a lockfile |
| S-07 | Medium | **Sensitive local data is unencrypted** (SQLite journal, relapse, smoking logs). `allowBackup` is not set in `app.config.js`, so platform default behaviour applies (verify the generated manifest). The app lock is a UI gate, not at-rest encryption | `src/services/database/client.ts`, `app.config.js` | Decide on encryption (SQLCipher or similar), set backup rules explicitly |
| S-08 | Low–Medium | **Third-party tokens are stored but never server-verified** (Google ID token, Facebook access token). Harmless while nothing consumes them, but `isAuthenticated()` returns true for any non-empty stored token | `auth/authService.ts`, `googleAuthService.ts` | Verify server-side before using for any entitlement or data access |
| S-09 | Low–Medium | **Facebook SDK defaults to App ID `"0"`** when unset, and the production guard does not check it | `app.config.js` | Require real values in production, or remove the Facebook SDK |
| S-10 | Low | `NSUserTrackingUsageDescription` text refers to "optional cloud sync analytics", which does not exist and is inconsistent with the ads plugin's own description | `app.config.js` | Align iOS tracking text with real behaviour |
| S-11 | Low | `SECURITY.md` says "no backend exists" while `backend/` is present, and its "secret scan" regex would also match many benign strings | `SECURITY.md` | Update and use a real scanner (e.g. gitleaks) in CI |

**Not performed:** dependency vulnerability scan (`npm audit` needs network access and was not run), dynamic testing, and a native-binary review.

---

## 9. Privacy and Store-Policy Review

| Item | Status |
|---|---|
| Hosted privacy policy | Present as `privacy-policy/index.html`, dated 27 Sep 2026, but contact line is the placeholder `YOUR-SUPPORT-EMAIL@example.com`. No in-repo evidence it is hosted |
| Policy vs. code | **Omitted:** Google Sign-In, Facebook SDK, phone numbers and OTPs processed by Twilio, optional remote AI-coach endpoint, and the RevenueCat identifier passed via `logIn(user.id)`. The policy says health entries "remain on the device", which is true only if the optional endpoints are never used |
| Ads and consent | UMP consent gathering is implemented (`AdsConsent.gatherConsent()`), which is positive. Ad calls appear only on the Home, Progress and Journal tabs (banners) and after a journal save (interstitial); none were found in craving, login or onboarding screens |
| Account deletion | In-app "Delete Account & All Data" wipes local tables and credentials. No cloud account exists. Play's account-deletion URL requirement should be checked against the final feature set |
| Health disclaimer | Present in README, settings "Legal" card and constants |
| Docs | `PLAY_STORE_DATA_SAFETY.md`, `PRIVACY_POLICY_REQUIREMENTS.md`, `HEALTH_DISCLAIMER_REQUIREMENTS.md` exist but are checklists, not completed filings |

---

## 10. Documentation Consistency

The repository's self-reports disagree with the code and with each other:

| Topic | Document says | Code / other document says |
|---|---|---|
| AdMob | `PROJECT_AUDIT.md`: "NOT CONFIGURED… no AdMob SDK dependency" | `package.json` includes `react-native-google-mobile-ads`; full ad service, banner and consent code exists |
| Backend | `PROJECT_AUDIT.md`, `SECURITY.md`: no backend | `backend/` Express + Twilio server exists |
| RevenueCat | `PROJECT_AUDIT.md`: `react-native-purchases` not present | Present (v10.10.2) and wired in `subscriptionService.ts` |
| Android package | `PROJECT_AUDIT.md`: `com.yourcompany.quitsmokingcoach` placeholder | `app.config.js`: `com.quitsmoking.coach`; E2E flows still use the old placeholder |
| Config file | `PROJECT_AUDIT.md` cites `app.json` | Only `app.config.js` exists |
| Unit tests | "6 suites / 40 tests… verified passing" | 9 suites / 66 cases present (static count). No run performed here |
| Expo / RN versions | `PROJECT_AUDIT.md`: Expo ~57.0.15, RN 0.86.2; `FIXES.md`: expo ~57.0.24 | Lockfile: expo 57.0.25, RN 0.86.3 |
| Premium price | `CURRENT_FIXES.md`: "$5 lifetime" | Code and other docs: $4.99 |
| Jest | `PROJECT_AUDIT.md` and a `jest.config.js` comment cite a Jest 30 / jest-expo conflict "documented in README.md" (the README does not mention it) | `package.json` pins Jest ~29.7.0 |
| Product name | README quick start: `cd quitsmoking` | Archive root is `quitsmoking-main` |

Treat "PRODUCTION_READY.md", "PRODUCT_STATUS.md" and similar documents as aspirational until re-validated.

---

## 11. Build Readiness (static assessment)

I did not run `npm install`, `tsc`, tests or a build (no network access, and execution of project code was out of scope). Findings come from reading configuration and code.

| Check | Status |
|---|---|
| Dependency manifest and lockfile consistent | Yes (lockfile matches `package.json` for key packages; integrity hashes present) |
| TypeScript config | Strict; not compiled here |
| Expo Go compatibility | Partial. Ads, IAP, Google/Facebook login need a dev client or EAS build (by design) |
| Production env guards | Present (test AdMob IDs, ad-unit IDs and RevenueCat key are enforced). Facebook IDs are not |
| EAS project ID | **Missing** (`extra.eas.projectId` absent; `eas init` required) |
| `eas submit` credentials | **Placeholders** (`your-apple-id@example.com`, `REPLACE_WITH_…`); Android service-account file referenced but not supplied (correctly) |
| Android signing | Not in repo (appropriate); EAS-managed signing expected |
| Google / Facebook OAuth | Requires real client IDs and SHA-1 fingerprints for the final package |
| AdMob / RevenueCat | Requires real accounts, product `quit_smoking_premium_lifetime` and entitlement `premium` |
| Branding | Default Expo icon and splash |
| Privacy policy | Placeholder contact; not verified as hosted |
| E2E tests | Cannot run as written (wrong `appId` in all four flows) |
| Backend | Runs from `.env`; no lockfile; no tests; no deployment config |
| Native targets | No `android/` or `ios/` folders (managed workflow); minimum SDK levels inherited from Expo defaults and unverified |

**Readiness rating: Low-to-Medium.** The code appears structurally complete for an MVP. The remaining distance to a store release is mostly configuration, compliance and quality assurance, plus the High-severity fixes above.

---

## 12. Risk Register

| # | Risk | Likelihood | Impact | Rating |
|---|---|---|---|---|
| R-1 | Authorship / IP ownership cannot be established (no Git history, no named owner, boilerplate license) | High | High | **High** |
| R-2 | AI-generated code with undetermined copyright status or tool-terms implications | Medium | Medium–High | **Medium–High** |
| R-3 | Store rejection or regulatory complaint from privacy-policy gaps (health-adjacent app with ads and Facebook SDK) | High | High | **High** |
| R-4 | User-safety failure in the AI coach's crisis handling | Medium | High | **High** |
| R-5 | OTP backend cost abuse (SMS pumping) if deployed as written | Medium | High (financial) | **High** |
| R-6 | Misleading internal documentation leads to wrong decisions | High | Medium | **Medium** |
| R-7 | Unverified build and test state on a bleeding-edge stack | Medium | Medium | **Medium** |
| R-8 | Weak local credential handling and unencrypted health journal data | Medium | Medium | **Medium** |
| R-9 | Default Expo icon and placeholder store assets cause branding or review problems | High | Low–Medium | **Low–Medium** |
| R-10 | Low automated test coverage of risky areas (auth, billing, ads, backend) | High | Medium | **Medium** |

---

## 13. Final Recommendation

**Verdict: CONDITIONAL. Suitable as a prototype or MVP foundation; not acceptable as a finished, owned, release-ready product on current evidence.**

**Gate 1: Provenance and ownership (blocking)**
1. Obtain the full repository (`git clone --mirror`) and complete the §4 history analysis. Verify the snapshot SHA.
2. Obtain a written statement of who authored the code and which tools were used. Obtain an IP assignment or a valid license from the legal owner. Replace the placeholder `LICENSE`.
3. If this repo is being used to judge a person's skills, do not rely on it alone. Use a live technical interview or code walkthrough, given the AI-generation indicators in §5.2.

**Gate 2: Must-fix before any release**
4. Fix privacy policy contact details and align policy, Play Data Safety and in-app disclosures with actual data flows (S-03).
5. Harden the AI coach's crisis detection and add real crisis resources (S-02). Secure or remove the remote endpoint option (S-05).
6. If the OTP backend will be deployed, fix S-01 and S-06, and commit a lockfile.
7. Hash local passwords or remove them (S-04). Decide on at-rest encryption and backup rules (S-07).
8. Replace default Expo icons and splash. Run `eas init`, and set real AdMob, RevenueCat, Google and Facebook configuration (or remove Facebook).

**Gate 3: Quality and engineering hygiene**
9. In a networked environment run `npm ci`, `npx tsc --noEmit`, `npm test`, `npm run test:integration`, and `npm audit`. Record results.
10. Fix the E2E `appId`, remove duplicate `.native` files (use platform extensions properly), delete or correct stale documents, and consolidate the 50 Markdown files to a small curated set.
11. Add tests for auth, billing, notifications, the coach and the backend, and add CI with a secret scanner.

**Estimated position.** With provenance resolved, the remaining engineering work is modest relative to the codebase size (mostly configuration, compliance and hardening). Without resolved provenance and ownership, the project should be treated as unverified.

---

## Appendix A — Scope, Method and Limitations

**Scope.** All 247 archive entries were enumerated. Configuration files, the backend, authentication, billing, ads, AI-coach, database client, export, privacy policy, tests and selected UI files were read in full or in the relevant sections. The remaining UI components were inventoried and scanned by pattern but not read line-by-line.

**Techniques.** File inventory; non-blank-LOC counting by layer; duplicate-file diffing; regex secret and insecure-pattern scans; SQL-construction review; lockfile analysis (resolution source, integrity, license metadata); test and comment counting; visual check of the app icon; cross-checking of documents against code.

**Limitations**
- **No Git history** (largest limitation). Contributors, commit authenticity and timeline are unverified.
- **No execution.** Tests, type-check, build and dependency audit were not run. Counts of tests are static.
- **No network.** Package versions were checked only against the lockfile's internal metadata, not the live registry.
- **No similarity search** against public code corpora. Originality conclusions are based on inspection and internal evidence only.
- **AI-generation findings are indicators**, not proof.
- **Not legal advice.** Licensing and ownership notes are factual observations for counsel to review.
- No sensitive values were found or reproduced. The report cites file paths and behaviours, not secrets.

## Appendix B — Files Referenced

`LICENSE` · `package.json` · `package-lock.json` · `backend/package.json` · `app.config.js` · `eas.json` · `.env.example` · `.gitignore` · `.npmrc` · `README.md` · `SECURITY.md` · `PROJECT_AUDIT.md` · `PRODUCTION_AUDIT_REPORT.md` · `FIXES.md` · `CURRENT_FIXES.md` · `AUDIT_FIXES.md` · `assets/README.md` · `privacy-policy/index.html` · `backend/src/server.js` · `src/services/{secureStore,biometricAuthService}.ts` · `src/services/auth/*` · `src/services/subscription/subscriptionService.ts` · `src/services/ai/quitCoachService.ts` · `src/services/ads/*` · `src/services/database/*` · `src/services/export/dataExportService.ts` · `app/(tabs)/progress.tsx` · `app/settings/index.tsx` · `app/coach/index.tsx` · `tests/**`

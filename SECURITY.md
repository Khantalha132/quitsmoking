# SECURITY

## Secret scan results (performed at handover)

A full-repository scan for API keys, passwords, tokens, private keys,
Firebase credentials, AdMob secrets, and signing keys was run against
every `.ts`, `.tsx`, `.json`, and `.js` file (excluding `node_modules`):

```
grep -rniE "api[_-]?key|secret|password|AIza|firebase|admob|ca-app-pub" \
  --include="*.ts" --include="*.tsx" --include="*.json" --include="*.js" .
```

**Result: no secrets found.** The only matches were the string
`"password"` used as an input field's placeholder text and
`secureTextEntry` prop in `app/(onboarding)/account.tsx` (the account
signup form's password field label) — expected and safe, not a leaked
credential.

**Files needing cleanup: none.** No `.env` file exists in the repo (only
`.env.example`, which is correct and contains no real values — every
field is blank). No `.jks`/`.keystore`/`.p8`/`.p12`/`.mobileprovision`
files exist. No `google-service-account.json` exists.

## `.gitignore` status

Already present and correctly configured at handover, covering:
```
node_modules/
.expo/
dist/
web-build/
*.log
.env
.env.local
android/
ios/
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision
.DS_Store
coverage/
.metro-health-check*
google-service-account.json
```
No changes were needed to this file at handover — it already correctly
excludes every category of secret/build-artifact relevant to this
project's stack.

## Ongoing security practices to maintain

1. **Never commit a real `.env` file.** Always work from `.env.example`
   as a template; real values go in your local `.env` (gitignored) or
   in EAS Environment Variables for cloud builds.
2. **Never hardcode ad unit IDs, Firebase config, or Supabase keys
   directly in source files** — even though several of these (App IDs,
   public anon keys) are technically safe to expose per their
   providers' own documentation, routing them through `.env` keeps a
   single source of truth and makes test/production swaps trivial and
   auditable.
3. **Never commit a keystore or provisioning profile.** See
   `ANDROID_SIGNING.md` — let EAS manage these in encrypted storage.
4. **Before every release**, re-run the secret scan above against the
   current source tree — a quick, cheap habit that catches accidental
   `console.log(apiKey)` or copy-pasted example credentials before they
   ship.
5. **Auth tokens** are correctly routed through `expo-secure-store`
   (`src/services/secureStore.ts`), not the general SQLite
   key-value settings table — maintain this separation if you extend
   authentication.
6. **If you add a real backend** (Firebase/Supabase, per the pluggable
   `AuthProvider` interface in `src/services/auth/authService.ts`),
   ensure server-side security rules are configured before going live —
   a client-safe API key does not mean your data is safe by default;
   the security model depends entirely on your backend's access rules,
   which this project does not yet have since no backend exists.
7. **Google Play API access / service account JSON** (`google-service-account.json`,
   used only if you set up automated `eas submit`) — treat this file
   with the same care as a private key. It grants publishing access to
   your Play Console app.

## Reporting

If you discover a security issue in this codebase after handover,
address it directly — there is no external maintainer or disclosure
process for this private project.

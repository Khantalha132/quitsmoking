# ANDROID SIGNING / KEYSTORE

## What Android app signing is

Every Android app must be cryptographically signed before it can be
installed or published. The signature proves that updates to your app
genuinely come from you, not an impostor. Google Play will refuse to
accept an unsigned or improperly-signed bundle.

## Does this project already have a keystore?

**No.** Confirmed by direct inspection: no `.jks` or `.keystore` file
exists anywhere in the repository, and `.gitignore` already excludes
`*.jks` (correct — a keystore must never be committed to source control).

## Where would signing configuration live?

For a managed Expo project using **EAS Build**, you do not manage a
keystore file yourself at all by default — **EAS Build generates and
securely stores it for you** the first time you run a production build,
unless you explicitly provide your own.

## Recommended approach: Google Play App Signing + EAS-managed upload key

This is the modern, Google-recommended model, and what you should use:

1. **Play App Signing** (Google-side): Google holds your actual app
   signing key and re-signs your app for distribution. You never handle
   this key directly. This is enabled by default for all new apps on
   Google Play.
2. **Upload key** (your side): a separate key you use to sign the bundle
   you upload to Play Console. Google verifies the upload, strips your
   upload signature, and re-signs with the real app signing key before
   distributing to users.

With EAS Build, your upload key is the one EAS manages. Run:
```bash
eas build --platform android --profile production
```
On first run, EAS will ask whether it should generate and manage a new
Android keystore for you. **Say yes** — this is the simplest, safest path
for a solo developer/small team, since Expo securely stores it in your
EAS account rather than on your local disk.

## If you prefer to generate your own keystore

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore my-release-key.keystore \
  -alias my-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000
```
You'll be prompted for a keystore password, key password, and identity
details. Then configure EAS to use it:
```bash
eas credentials
```
Select Android → production → "Set up a new keystore" → "Provide my own
keystore" and follow the prompts to upload it into EAS's encrypted
credential storage.

## How to securely store it (if you manage your own)

- Never commit it to Git (already blocked by `.gitignore`).
- Store the `.keystore` file and its passwords in a password manager
  (1Password, Bitwarden) or a secrets vault — not in plaintext notes.
- If using EAS-managed credentials, EAS's encrypted storage IS your
  backup — you can always retrieve it via `eas credentials`.

## How to back it up

```bash
eas credentials
```
→ Android → production → "Download credentials" gives you an encrypted
copy of everything EAS is holding for you. Store that downloaded file
somewhere durable (encrypted cloud storage, offline backup) — **losing
your upload key/keystore permanently blocks you from publishing updates
to an existing Play Store listing under Play App Signing**, though Play
App Signing does provide a Google-assisted key-reset process for exactly
this scenario as a last resort.

## What NOT to commit to GitHub

- `*.keystore`, `*.jks` files
- Keystore passwords, key passwords, key aliases (if you keep notes on
  these, keep the notes out of the repo too)
- `google-service-account.json` (used for automated Play Console
  uploads via `eas submit` — already gitignored)
- Any Apple `.p8`/`.p12`/`.mobileprovision` files

All of the above are already covered by the project's `.gitignore`.

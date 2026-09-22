# BACKUP AND DISASTER RECOVERY

## Source code
- **Primary backup**: push this repository to a private GitHub (or
  equivalent) remote. At handover, the local repo has no commits yet and
  no remote configured — this should be your very first action after
  receiving this project.
  ```bash
  git add .
  git commit -m "Initial commit: Quit Smoking Coach v1.0.0"
  git remote add origin YOUR_PRIVATE_REPO_URL
  git push -u origin master
  ```
- Enable GitHub's built-in backups are sufficient for source — no
  additional tooling needed for code itself.

## Environment configuration
- Your real `.env` file is **never** committed (by design). Back it up
  separately — a password manager's secure notes feature, or an
  encrypted file in cloud storage, both work well for a small number of
  values.
- If you use EAS Environment Variables instead of local `.env` for
  builds, those already live durably in your EAS/Expo account — no
  separate backup needed, but document which variables you've set there
  (e.g. in your password manager) so you can reconstruct them if you
  ever need to migrate EAS accounts.

## Signing credentials (the highest-stakes item to back up)
- If EAS manages your keystore (recommended, see `ANDROID_SIGNING.md`):
  ```bash
  eas credentials
  ```
  → Android → production → download an encrypted backup. Store this
  file somewhere durable and separate from your primary dev machine
  (encrypted cloud storage, a second physical location, etc).
- **Losing this permanently blocks publishing updates** to an existing
  Play Store listing (Play App Signing does have a Google-assisted
  recovery process as a last resort, but it's slow and not guaranteed
  — don't rely on it).

## EAS project
- Your EAS project ID (`app.json` → `extra.eas.projectId`, set via `eas
  init`) is tied to your Expo account. As long as you retain access to
  that Expo account (and its associated email/2FA), your EAS project,
  build history, and credentials are recoverable at any time by logging
  back in — no separate backup action needed beyond safeguarding your
  Expo account login itself.

## Firebase / Supabase configuration
- `NOT CONFIGURED` today (see `PROJECT_AUDIT.md`). If you add either
  later: back up your project's configuration export (Firebase console
  → Project settings → export, or Supabase's project settings) and store
  it alongside your other credential backups. Treat service account
  keys/admin keys with the same care as a signing keystore.

## AdMob configuration
- Your AdMob account, App ID, and ad unit IDs live in Google's AdMob
  dashboard tied to your Google account — no local file to back up.
  Safeguarding your Google account (strong password, 2FA) IS the backup
  for this.
- Keep a plain-text or password-manager note of your actual App ID and
  ad unit ID values regardless — useful for quickly reconstructing
  `.env`/`app.json` config if you ever need to redeploy from a fresh
  machine.

## Google Play Console information
- Similarly tied to your Google Play Developer account. Enable 2FA on
  the associated Google account — losing access to this account with no
  recovery path could mean losing control of your entire published app
  listing, which is generally unrecoverable.
- Play Console itself keeps your store listing, release history, and
  signing configuration (Play App Signing) durably — no separate export
  needed beyond safeguarding account access.

## What NOT to do
- Do not put any of the above (keystores, `.env` values, service account
  JSON files) directly into the GitHub repository, even a private one —
  a private repo can still be accidentally made public, added
  collaborators can see full history, and secrets in git history are
  extremely hard to fully purge after the fact. Use dedicated secret
  storage (password manager, EAS Environment Variables, encrypted cloud
  storage) for every credential category above.

## Recovery drill (recommended, not yet performed)
Periodically verify you can actually recover from these backups — e.g.
once a quarter, confirm you can still run `eas credentials` and retrieve
your keystore, and that your `.env` backup still matches what's
currently deployed. An untested backup is not a real backup.

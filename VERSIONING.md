# VERSION MANAGEMENT

## Current values (confirmed by inspection)

| Field | Value | Location |
|---|---|---|
| Version name | `1.0.0` | `app.json` → `expo.version` |
| Android version code | Not statically set — managed remotely | `eas.json` → `"appVersionSource": "remote"` |
| iOS build number | Same — remotely managed | Same setting applies to both platforms |

## How `appVersionSource: "remote"` works

EAS Build tracks and auto-increments your Android `versionCode` and iOS
`buildNumber` on Expo's servers, independent of what's in `app.json`.
This means:
- You do **not** need to manually bump a version code before each build.
- Every `eas build --profile production` automatically gets the next
  incremented code.
- You control the **human-readable version name** (`app.json` →
  `expo.version`) yourself — this is what users see in the Play Store.

## Semantic versioning for `expo.version`

Follow `MAJOR.MINOR.PATCH`:
- **MAJOR** — breaking changes to data format, major redesign, or a
  relaunch-level feature set change.
- **MINOR** — new features (e.g. adding AdMob, adding a new tracking
  screen), backward-compatible.
- **PATCH** — bug fixes, copy changes, small tweaks.

Example progression for this app: `1.0.0` (first release) → `1.1.0`
(AdMob added) → `1.1.1` (fixed a banner placement bug) → `1.2.0` (added
rewarded ads) → `2.0.0` (added cloud sync / real accounts, a genuinely
major architecture change).

## How to bump the version

Edit `app.json`:
```json
{
  "expo": {
    "version": "1.1.0"
  }
}
```
Then build as usual — `eas build` picks this up automatically. No other
file needs a matching edit (there's no separate native version field to
keep in sync, since this is a managed Expo project with no committed
`android/`/`ios/` folders).

## Release notes

Keep a simple running log — this repo does not currently include a
`CHANGELOG.md`; consider adding one as releases accumulate. At minimum,
write meaningful release notes directly in Play Console's "What's new"
field for each production rollout (required by Play Console, and useful
for your own history even if you skip a formal changelog file).

## Updating iOS version (for future reference)

Same `app.json` → `expo.version` field is shared across both platforms
in this project — no separate iOS version field exists to maintain.

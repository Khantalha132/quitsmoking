# GOOGLE ADMOB SETUP

**Current status: `NOT CONFIGURED`.** No AdMob SDK, ad unit IDs, or ad
components exist anywhere in this codebase today (confirmed by direct
inspection — see `PROJECT_AUDIT.md`). This document is the complete,
accurate path to add it, since AdMob is the app's primary monetization
model.

Per the project instruction to not unnecessarily modify the existing
app, **the code changes below are not yet applied** — this is a guide
for you (or a developer) to follow. The changes described are small,
additive, and isolated (a new dependency + a small ad-rendering
component + a few config lines), not a rebuild.

---

## 1. Create a Google AdMob account

Go to https://admob.google.com → sign in with the Google account you
want to own this app's ad revenue → complete the account setup wizard
(business/individual details, payment address, tax info). Payment info
can be completed later, but you'll need it before AdMob will pay out.

## 2. Create an Android app in AdMob

AdMob dashboard → **Apps** → **Add app** → "No" (if not yet published on
Play Store) → enter the app name → **Add**. This generates an **App ID**
in the format `ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`.

> If you've already published the app to Play Store (even to internal
> testing) under its final package name, choose "Yes" and search for it
> by package name instead — this links the AdMob app record to your
> actual Play Store listing.

## 3. Register the package/application ID

Make sure the package name you registered in AdMob **exactly matches**
`app.json` → `expo.android.package` (see `ANDROID_PACKAGE_CONFIG.md` —
change that placeholder value first if you haven't already).

## 4–7. Create ad units

AdMob dashboard → your app → **Ad units** → **Add ad unit**, once per
format you plan to use:

| Format | Recommended for this app | Notes |
|---|---|---|
| Banner | Home, Statistics screens | Persistent, low-friction, lowest revenue per impression but highest fill rate |
| Interstitial | Between natural navigation breaks (e.g. after saving a journal entry, NOT after craving-mode actions) | Higher revenue, higher annoyance risk — use sparingly, see Ad Placement Strategy below |
| Rewarded | Optional bonus content, e.g. "watch an ad to unlock an extra motivational pack" | User opts in voluntarily — best for user experience/revenue tradeoff |
| Native | Not currently recommended for this app | Would require custom UI per ad; adds complexity disproportionate to a v1 monetization pass |

Each ad unit gives you an **Ad unit ID** in the format
`ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ`.

## 8. Copy the App ID and Ad Unit IDs

Save them somewhere for the next step — you'll need:
- 1 App ID (`ca-app-pub-...~...`)
- 1 Banner ad unit ID (`ca-app-pub-.../...`)
- 1 Interstitial ad unit ID (optional)
- 1 Rewarded ad unit ID (optional)

## 9. Install the SDK

```bash
npx expo install react-native-google-mobile-ads
```
This is the official, actively-maintained community package with a
built-in Expo **config plugin** (meaning it auto-injects the required
Android manifest `<meta-data>` entry and iOS `Info.plist` keys — you
don't hand-edit native files in a managed workflow).

## 10. Configure `app.json`

Add the plugin to `expo.plugins`, alongside the existing entries:
```json
{
  "expo": {
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-secure-store",
      ["expo-notifications", { "icon": "./assets/icon.png", "color": "#059669" }],
      ["expo-splash-screen", { "image": "./assets/splash-icon.png", "imageWidth": 200, "resizeMode": "contain", "backgroundColor": "#059669" }],
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY",
          "iosAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~ZZZZZZZZZZ"
        }
      ]
    ]
  }
}
```
Use your real App ID here — this specific value (App ID, not ad unit ID)
is not a secret and is meant to be embedded in the client per Google's
own documentation, so committing it in `app.json` is fine. **Ad unit
IDs**, however, should go through `.env` (see below) so you can swap
test/production values without touching code.

## 11. Configure environment variables

In `.env` (never committed):
```
EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ
EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/WWWWWWWWWW
EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID=ca-app-pub-XXXXXXXXXXXXXXXX/VVVVVVVVVV
```
These are already documented as placeholders in `.env.example`.

A minimal ad component would live at `src/components/ads/BannerAd.tsx`
and read the unit ID via `process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID`,
falling back to Google's test ID (below) when unset — mirroring the same
"safe by default, never breaks dev builds" pattern already used by
`src/services/ai/quitCoachService.ts` in this codebase.

## 12. Test advertisements

**Always use Google's official test ad unit IDs during development —
never your real ad unit IDs on a device you personally use:**

| Format | Test ad unit ID (Android) |
|---|---|
| Banner | `ca-app-pub-3940256099942544/6300978111` |
| Interstitial | `ca-app-pub-3940256099942544/1033173712` |
| Rewarded | `ca-app-pub-3940256099942544/5224354917` |
| App ID (test) | `ca-app-pub-3940256099942544~3347511713` |

These are Google-published constants, safe to hardcode as your
development fallback.

## 13. Replace test IDs with production IDs

Before your production build, ensure `.env` (or your EAS build
environment/secrets) has your **real** ad unit IDs, and `app.json` has
your **real** App ID. Since `.env` is gitignored, set these as EAS
Environment Variables for your production profile instead so cloud
builds pick them up:
```bash
eas env:create --environment production --name EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID --value "ca-app-pub-..."
```
(repeat per variable.)

## 14. Verify ads before release

- Build a **preview** profile build (`eas build --profile preview
  --platform android`), install the `.apk` on a real device, and confirm
  ads render in each configured placement.
- **Never tap/click your own live ads** — this is a policy violation
  that can get your AdMob account suspended. Use test ad units for all
  personal verification; only real users should see production ad units
  serving live ads.

---

## Important AdMob policy notes

- Google requires an **App-ads.txt** file if you have a developer
  website, and requires your app's **Data Safety** section (Play
  Console) to accurately reflect AdMob's data collection — see
  `PLAY_STORE_DATA_SAFETY.md`.
- AdMob accounts can take days to be approved for payments after your
  first ad requests — this is normal, not an error.
- New AdMob accounts/apps may see low fill rates for the first days to
  weeks while Google's ad network "learns" your traffic — expect
  eCPMs to be unstable initially.

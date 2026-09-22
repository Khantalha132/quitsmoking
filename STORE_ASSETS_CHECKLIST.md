# APP STORE ASSETS CHECKLIST

## Android (Google Play)

| Asset | Dimensions | Format | Repo location | Exists today? | Needs creation? |
|---|---|---|---|---|---|
| App icon | 512×512px (Play Console upload; app.json source is 1024×1024) | PNG, 32-bit, no alpha for the Play Console upload | `assets/icon.png` | Yes — **Expo default placeholder**, not real branding | **Yes, replace** |
| Adaptive icon foreground | 1024×1024px | PNG, transparent background | `assets/android-icon-foreground.png` | Yes — placeholder | **Yes, replace** |
| Adaptive icon background | 1024×1024px | PNG, no transparency | `assets/android-icon-background.png` | Yes — placeholder | **Yes, replace** |
| Adaptive icon monochrome | 1024×1024px | PNG, white on transparent | `assets/android-icon-monochrome.png` | Yes — placeholder | **Yes, replace** |
| Feature graphic | 1024×500px | PNG or JPEG, no alpha | Not in repo | No | **Yes, create** — required for Play Store listing page |
| Phone screenshots | Min 2, max 8; 16:9 or 9:16, min dimension 320px, max 3840px | PNG or JPEG | Not in repo | No | **Yes, create** — capture from a real running build, overlay text per `PLAY_STORE_LISTING.md` |
| Tablet screenshots | Same constraints, 7" and 10" | PNG or JPEG | Not in repo | No | Optional — only required if you declare tablet support; `app.json` does not currently restrict tablets, so recommended if you want tablet listing visibility |
| Splash screen | Configured via `expo-splash-screen` plugin, ~200px wide centered mark | PNG, transparent | `assets/splash-icon.png` | Yes — placeholder | **Yes, replace** |
| Promo video (optional) | YouTube URL | — | N/A | No | Optional, not required for launch |

## iOS (deprioritized per project instructions, for future reference)

| Asset | Dimensions | Notes |
|---|---|---|
| App icon | 1024×1024px | Same source file (`assets/icon.png`) can serve both platforms if square/no-transparency |
| Screenshots | Per-device-size requirements (6.7", 6.5", 5.5" displays minimum) | Not started |

## How to produce real screenshots

1. Build a preview APK: `eas build --profile preview --platform android`
2. Install on a real device or emulator running a recent Android version
   with Google Play Services (needed to see how AdMob banners actually
   render, once integrated).
3. Populate the app with realistic demo data (a few days of streak,
   some journal entries, an unlocked achievement or two) so screenshots
   look like real usage, not an empty first-run state.
4. Capture native device screenshots (`adb shell screencap` or the
   device's own screenshot function).
5. Add the screenshot text overlays from `PLAY_STORE_LISTING.md` using
   any design tool (Figma, Canva) — keep text large and legible at
   thumbnail size, since Play Store shows screenshots small in search
   results.

## Design direction

See `src/theme/tokens.ts` for the app's actual color palette (emerald/
teal primary, `#059669` as the dominant brand color already used in
`app.json`'s splash background and Android adaptive icon background).
Real icon/screenshot design should stay consistent with this palette
rather than introducing new brand colors.

# AD PLACEMENT STRATEGY

**Audit finding: no advertisements currently exist anywhere in the app**
(confirmed by inspection — no AdMob SDK or ad component is present in
any screen file under `app/`). This document specifies where they should
go once `ADMOB_SETUP.md` has been followed, based on the actual screen
inventory in this codebase.

## Recommended placements

### Home (`app/(tabs)/home.tsx`)
- **Format**: Banner
- **Location**: Below the "Today's Motivation" card, above or below the
  "CRAVING NOW?" button — **never directly above it**, to avoid any
  accidental mis-tap on an ad when a user is reaching for crisis support.
- **Trigger**: Static, loads on screen mount.
- **Frequency**: Persistent while the screen is visible; standard AdMob
  banner refresh interval (Google default ~60s, do not set faster).

### Statistics / Cravings tab (`app/(tabs)/cravings.tsx`)
- **Format**: Banner
- **Location**: Bottom of the scroll content, below the recent-cravings
  list.
- **Trigger**: Static, loads on screen mount.

### Progress (`app/(tabs)/progress.tsx`)
- **Format**: Banner (optional — lower priority than Home/Statistics
  since users spend less time here)
- **Location**: Bottom of the scroll content, below achievements.

### Journal (`app/(tabs)/journal.tsx`)
- Not currently recommended for a banner — this is where users process
  difficult emotions in writing; keeping it ad-free supports the
  product's non-shaming, supportive tone established throughout
  `src/constants/content.ts`.

### Interstitial (optional, use sparingly)
- **Best candidate trigger**: after saving a journal entry (a natural
  completion point, not mid-task), or after logging a cigarette (a
  neutral data-entry action, not an emotionally loaded moment).
- **Frequency cap**: no more than once per session, and never on
  consecutive uses of the same action — implement a simple
  session-counter guard before showing.
- **Do NOT** trigger an interstitial immediately after "I Smoked" or
  "Craving Passed" — see Craving/Emergency Mode below.

### Rewarded ads (optional, opt-in only)
- **Concept**: e.g. "Watch a short ad to unlock an extra set of
  motivational quotes" or "Watch an ad to unlock a bonus achievement
  badge style."
- **Trigger**: Only ever behind an explicit user tap on a clearly-labeled
  button (e.g. in Settings or Profile) — **never automatically shown.**
- This is the least intrusive ad format from a UX standpoint since the
  user is choosing the tradeoff.

### Craving / Emergency Mode (`app/craving/index.tsx`) — **NO ADS, EVER**
This is a deliberate, non-negotiable exclusion. A user opening this
screen is actively resisting a craving or has just relapsed and is being
walked through a non-shaming support flow (`app/log/relapse.tsx`). Any
advertisement here — banner, interstitial, or otherwise — would be:
1. A genuine harm-reduction/user-trust violation (interrupting a support
   tool with a monetization prompt at the exact moment someone needs
   help).
2. A near-certain driver of 1-star reviews and uninstalls if ever
   noticed by users or reviewers.

Keep this screen, and the entire `app/log/relapse.tsx` flow, **100% ad-free**.

## Summary table

| Screen | Format | Trigger | Frequency |
|---|---|---|---|
| Home | Banner | On mount | Persistent |
| Statistics/Cravings | Banner | On mount | Persistent |
| Progress | Banner | On mount | Persistent (optional) |
| Journal | None | — | — |
| Post journal-save / post cigarette-log | Interstitial (optional) | After action completes | ≤1 per session |
| Settings/Profile bonus content | Rewarded | User-initiated tap only | Unlimited (user-gated) |
| Craving Mode | **None** | — | **Never** |
| Relapse flow | **None** | — | **Never** |

## UX reasoning

The app's entire product voice (see `src/constants/content.ts` —
non-shaming, non-guilt-based messaging throughout) is a genuine
competitive/retention asset for a wellness app in this category.
Aggressive or poorly-timed ads are the single most common cause of churn
in free wellness apps. The placements above are chosen to monetize the
app's "browsing" surfaces (Home, Statistics, Progress) while leaving its
"support" surfaces (Craving Mode, Relapse) completely untouched.

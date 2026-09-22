# MONETIZATION

## Primary revenue: Google AdMob

**Status: `NOT CONFIGURED` today** — see `ADMOB_SETUP.md` for the full
integration path and `AD_PLACEMENT_STRATEGY.md` for exactly where ads
should appear once integrated. The app remains completely free to
download and use; AdMob is the sole planned revenue source for v1.

## Future revenue options (not implemented, evaluate later)

### Premium subscription
An abstraction already exists in the codebase for this —
`src/services/subscription/subscriptionService.ts` defines a
`SubscriptionProvider` interface with a local stub implementation and a
documented list of gated premium features (`PREMIUM_FEATURES` constant:
advanced analytics, AI craving coach, unlimited journal, advanced
reports, cloud sync, personalized plans, advanced achievements, custom
reminders). **No real billing provider is wired in** — activating this
requires installing `react-native-purchases` (RevenueCat) or similar and
implementing the interface; no screen code needs to change when you do,
since every screen already calls through this abstraction.

### Donations
Simple one-time "support the developer" option (e.g. via a payment
link or platform like Buy Me a Coffee/Ko-fi, opened via an external
browser link — avoids in-app purchase compliance overhead entirely).
Low effort, low but non-zero revenue potential; fits this app's
supportive, non-pushy tone.

### Affiliate partnerships
E.g. linking to nicotine replacement therapy products, quit-smoking
books, or wellness products, with an affiliate/referral code. Requires
careful positioning to avoid undermining the app's non-commercial,
supportive feel — and requires disclosure per FTC guidelines (US) and
equivalent rules elsewhere. `VERIFY WITH LEGAL COUNSEL` on required
disclosure language if pursued.

### Sponsored wellness content
E.g. a sponsored tip-of-the-day from a legitimate health brand. Highest
trust risk of the options listed — would need very careful, clearly
labeled implementation to avoid feeling like it undermines the app's
"no guilt, no gimmicks" positioning. Lowest priority to pursue.

## How to measure performance once live

None of the following are currently instrumented (`NOT CONFIGURED` — no
analytics SDK exists in this codebase today, see `PROJECT_AUDIT.md`).
You will need to add an analytics SDK (Firebase Analytics is the most
common free pairing with an AdMob-monetized app, and integrates cleanly
via `@react-native-firebase/analytics` or Expo's Firebase support) before
any of these metrics are actually measurable in-app. Google Play
Console and the AdMob dashboard do provide some metrics without any
app-side instrumentation:

| Metric | Definition | Where to find it (once instrumented) |
|---|---|---|
| DAU | Daily Active Users | Firebase Analytics dashboard, or Play Console's "Statistics" (installs/uninstalls proxy only, not true DAU) |
| MAU | Monthly Active Users | Firebase Analytics dashboard |
| Retention | % of users returning on Day 1/7/30 after install | Firebase Analytics retention cohort view |
| Ad impressions | Count of ads actually shown | AdMob dashboard — available immediately once AdMob is integrated, no separate analytics needed |
| eCPM | Effective cost per 1,000 impressions — AdMob's core revenue metric | AdMob dashboard |
| Estimated revenue | AdMob's projected earnings | AdMob dashboard (actual payments lag behind this) |
| ARPDAU | Average Revenue Per Daily Active User = daily ad revenue ÷ DAU | Requires combining AdMob revenue data with a DAU figure from analytics — not automatically computed by either dashboard alone |
| Revenue by country | Geographic revenue breakdown | AdMob dashboard, segmentable by country natively |

**Practical starting point**: the AdMob dashboard alone gives you
impressions, eCPM, estimated revenue, and revenue-by-country with zero
additional app-side work, the moment ads go live. DAU/MAU/retention/
ARPDAU require adding an analytics SDK — treat this as a near-term
follow-up after the initial AdMob-only launch, not a blocker to
shipping v1.

# USER ACQUISITION

## Target markets

USA, UK, Canada, Australia, New Zealand, Ireland — all English-speaking,
comparable app-store behavior, and (per `ADMOB_PRIVACY_CONSENT.md`)
markets where privacy/consent handling is already accounted for.

## Google Play ASO (App Store Optimization)

- **Title**: `Quit Smoking Coach` — keep the core keyword ("Quit
  Smoking") in the title itself, since Play's search algorithm weights
  title matches heavily.
- **Short description**: front-load the strongest keywords within the
  80-character limit (already done in `PLAY_STORE_LISTING.md` —
  "smoke-free," "cravings," "savings," "health milestones" all appear).
- **Full description**: naturally repeat core terms (quit smoking, stop
  smoking, craving tracker, smoke free) a few times without keyword
  stuffing — Play's algorithm penalizes obvious stuffing, and it reads
  poorly to real users besides.
- **Screenshots**: the 8 pre-written captions in `PLAY_STORE_LISTING.md`
  double as both conversion copy and, since Play indexes some
  screenshot/listing text, a mild ASO signal.
- **Reviews/ratings**: prompt for a review at a positive moment (e.g.
  after a streak milestone or achievement unlock) rather than randomly —
  **not currently implemented**, consider adding an in-app review prompt
  (Android's native `In-App Review API`, available via
  `expo-store-review`) as a low-effort future addition.
- **Category selection**: Health & Fitness is correct and keeps you
  competing in a relevant, not oversaturated-with-unrelated-apps,
  category browse list.

## TikTok / YouTube Shorts

- Short-form content showing the app's actual UI in use tends to
  outperform polished ads for wellness/self-improvement apps — e.g. a
  15-30s clip of the Craving Mode breathing exercise, or a "day X
  smoke-free, here's what my app shows me" format.
- Partner with (or personally create content as) someone genuinely in a
  quit-smoking journey — authenticity matters disproportionately in this
  category; purely promotional content underperforms here.
- Always disclose sponsorship/affiliation per each platform's ad
  disclosure requirements if you pay a creator.

## SEO

- If you build a simple landing page/privacy-policy site (required
  regardless — see `PRIVACY_POLICY_REQUIREMENTS.md`), make it a real,
  content-rich page (not just a bare policy) covering quit-smoking tips,
  linking to the Play Store listing — this can rank for long-tail
  "how to quit smoking" queries over time and drive organic installs.
- Keep this modest in scope for v1 — a full content-marketing SEO
  strategy is a multi-month investment, not a launch-blocking task.

## Reddit / community marketing

- Relevant communities: r/stopsmoking, r/QuitSmoking-adjacent
  subreddits, and general wellness/self-improvement communities.
- **Do not spam-post the app.** Reddit communities (especially recovery/
  cessation-focused ones) are highly sensitive to obvious self-promotion
  and will react negatively, potentially harming your brand rather than
  helping it. If you participate, do so as a genuine community member
  first — answer questions, share the app only when directly relevant
  and clearly disclosed as your own project, and expect and accept some
  posts to be removed by moderators per subreddit self-promotion rules
  (check each community's specific rules before posting anything).

## Google Ads / App Campaigns

- Google's **App Campaigns** product is the standard paid-acquisition
  channel for Play Store apps — you provide creative assets/text and a
  target cost-per-install, and Google's ML optimizes placement across
  Search, Display, YouTube, and Discover automatically.
- Reasonable starting point once organic listing/ASO is solid: a modest
  daily budget test ($10-20/day) across 1-2 target markets first (e.g.
  US + UK) before scaling spend, since early campaign data quality
  matters more than early spend volume for Google's optimization
  algorithm.
- Track install cost against realistic AdMob-based revenue expectations
  (see `MONETIZATION.md`'s eCPM/ARPDAU metrics) before scaling spend —
  a free, ad-supported app has a fundamentally different acceptable
  cost-per-install ceiling than a paid or subscription app, and this
  will only be knowable once you have real eCPM data from your own
  AdMob account after a few weeks live.

## What to avoid

- Do not use bot installs, incentivized-install networks, or
  keyword-stuffed listings — these violate Google Play policy and risk
  account suspension, which would immediately end both your listing and
  your AdMob revenue.
- Do not make health outcome claims in any acquisition creative that
  aren't already reflected in the app's own vetted copy (see
  `HEALTH_DISCLAIMER_REQUIREMENTS.md`) — ad platforms increasingly
  scrutinize health-app marketing claims, and inconsistency between ad
  copy and in-app copy is a real rejection/suspension risk on Google Ads
  specifically for health-adjacent apps.

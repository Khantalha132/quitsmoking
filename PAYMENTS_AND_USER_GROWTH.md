# Payments & User Growth Setup

## Premium payments

The app currently contains a local QA entitlement for Premium. Do **not** publish that local unlock as the production payment mechanism.

Production flow:
1. Create a Google Play Console merchant/payments profile.
2. Add a bank account for payouts.
3. In Play Console create a **one-time product** with product ID `quit_smoking_premium_lifetime`.
4. Set the price (currently planned at USD 4.99; Google Play handles regional pricing/currency display).
5. Replace the local subscription provider with Google Play Billing or RevenueCat.
6. Test the purchase using Play Console license testers/internal testing.
7. Verify that the entitlement is restored after reinstall/login before publishing.

For Pakistan, Google currently supports merchant registration and bank-transfer payouts. Google says Pakistan merchants receive Play payouts in USD via bank transfer; confirm your bank's SWIFT/wire requirements before launch.

## AdMob

Create the AdMob app and Android ad units, then put the real App ID/ad-unit IDs into the production configuration. Never ship Google's test IDs as production IDs.

## Getting users

Start with a focused acquisition loop:
- Google Play ASO: "quit smoking", "stop smoking", "smoke free tracker", "quit smoking app".
- Short-form video: TikTok, Instagram Reels and YouTube Shorts with daily progress, money-saved and craving-mode demos.
- Reddit/community participation: provide genuinely useful quitting resources; do not spam links.
- A free web landing page with a quit-date calculator and store links.
- Ask users to share milestones and achievements.
- Use Play Console internal testing first, then closed/open testing and production.
- Track installs, activation (completed quit plan), day-1/day-7 retention, premium conversion and ad revenue.

Do not buy fake installs/reviews or use misleading health claims.

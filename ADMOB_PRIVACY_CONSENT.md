# ADMOB PRIVACY / CONSENT REQUIREMENTS

**This document is informational, not legal advice.** Items below marked
`VERIFY WITH LEGAL COUNSEL` genuinely require review by a lawyer familiar
with app privacy law in your target markets before you rely on them.

## Current status

`NOT CONFIGURED` — since AdMob itself is not yet integrated (see
`ADMOB_SETUP.md`), no consent management flow exists yet either. This
document specifies what's needed once it is.

## Privacy policy

Once AdMob is added, your privacy policy **must** disclose:
- That the app uses Google AdMob to serve ads.
- That AdMob may collect device identifiers (advertising ID), IP
  address, and general usage data to serve and measure ads.
- A link to Google's own privacy policy (https://policies.google.com/privacy) and, where required, Google's ad partner list.

See `PRIVACY_POLICY_REQUIREMENTS.md` for the full checklist.

## Consent: personalized vs. non-personalized advertising

Google requires apps to give users a way to choose between personalized
and non-personalized ads **in regions where this is legally required**
(notably the EEA/UK, and increasingly parts of the US). AdMob calls this
the **User Messaging Platform (UMP)**.

## Is a consent management solution (Google UMP) required for your target markets?

Per this project's stated target markets (USA, UK, Canada, Australia,
New Zealand, Ireland — see `USER_ACQUISITION.md`):

| Market | GDPR-style consent required? | Notes |
|---|---|---|
| UK | **Yes** | UK GDPR (post-Brexit equivalent) applies. |
| Ireland | **Yes** | EU member state, full GDPR applies. |
| Canada | Partial — PIPEDA has its own consent framework | `VERIFY WITH LEGAL COUNSEL` — not identical to GDPR but does require meaningful consent for data collection. |
| Australia | Partial — Australian Privacy Principles (APPs) | `VERIFY WITH LEGAL COUNSEL` — generally requires clear disclosure, less prescriptive than GDPR on ad consent specifically. |
| New Zealand | Partial — Privacy Act 2020 | `VERIFY WITH LEGAL COUNSEL` |
| USA | Varies by state (see below) | No single federal law; several states now require specific disclosures/opt-outs. |

**Practical recommendation**: implement Google's UMP SDK regardless of
which specific market a user is in. It automatically detects EEA/UK
users and shows the appropriate consent form, and can be configured to
show a simplified notice elsewhere. This is far simpler than building
market-specific logic yourself, and `react-native-google-mobile-ads`
(the SDK specified in `ADMOB_SETUP.md`) has built-in UMP support.

## GDPR (EEA/UK/Ireland)

Requires: a clear consent request before loading personalized ads,
ability to withdraw consent, and a "Legitimate Interest" disclosure for
non-personalized ads (Google still processes some data under legitimate
interest even without full consent — the UMP form handles this
distinction automatically when configured correctly). `VERIFY WITH LEGAL
COUNSEL` on your exact consent form copy.

## US state privacy laws

Several states (California/CCPA-CPRA, Virginia, Colorado, Connecticut,
Utah, and a growing list of others) have enacted privacy laws requiring
disclosures and, in some cases, an opt-out mechanism for "sale/sharing"
of data for advertising purposes. AdMob's data usage for ad targeting
can fall under these definitions. `VERIFY WITH LEGAL COUNSEL` on whether
your specific ad configuration and user volume trigger obligations under
each applicable state law — this genuinely varies by revenue/user-count
thresholds in some states.

Google's UMP SDK also supports a **US states regulations message type**
for exactly this purpose — enable it alongside the GDPR message type
when you configure UMP.

## Children's privacy (COPPA / Play Families Policy)

This app is a smoking-cessation wellness tool intended for adult users.
It does not appear to be "primarily directed at children" under
COPPA/Play Families Policy definitions, and should **not** be registered
as a "made for kids" or "family" app in Play Console.

**Action item**: When completing the Play Console "Target audience and
content" section, explicitly select an adult/general audience (not
"Designed for Families"), and do NOT enable child-directed AdMob
settings (`tagForChildDirectedTreatment`) — doing so would incorrectly
restrict ad personalization and could mismatch your actual audience
declaration. `VERIFY WITH LEGAL COUNSEL` only if you have reason to
believe a meaningful portion of your actual users are minors.

## Summary action list once AdMob is added

- [ ] Integrate Google UMP SDK (bundled with `react-native-google-mobile-ads`)
- [ ] Configure GDPR consent message for EEA/UK/Ireland users
- [ ] Configure US states regulations message
- [ ] Write/publish a privacy policy covering AdMob (see `PRIVACY_POLICY_REQUIREMENTS.md`)
- [ ] Do NOT mark the app as child-directed
- [ ] `VERIFY WITH LEGAL COUNSEL`: Canada/Australia/NZ-specific consent copy, and any US state-specific obligations beyond what UMP's default US states message covers

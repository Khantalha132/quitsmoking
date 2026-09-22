# HEALTH / MEDICAL DISCLAIMER REQUIREMENTS

## What already exists in the app

Confirmed by inspection — `app/settings/index.tsx` already contains a
"Legal" card with this exact text:

> "This app provides general wellness information and self-tracking
> tools. It is not a medical device and does not diagnose, treat, or
> cure any condition, and it does not guarantee specific health
> outcomes. If you have questions about quitting smoking, nicotine
> replacement therapy, or any health concern, please consult a
> qualified healthcare professional."

Additionally, `src/constants/healthMilestones.ts` deliberately uses
hedged, non-guaranteed language throughout (e.g. "begins to move toward
normal levels," "can drop substantially," "for many people") rather than
absolute claims, and the Progress screen (`app/(tabs)/progress.tsx`)
displays this line directly above the health milestone timeline:

> "Recovery varies between individuals. This timeline is educational,
> not a medical diagnosis or guarantee."

**This satisfies the core requirement already.** The remaining work is
making the disclaimer more discoverable and consistent across the
listing/store materials, not rewriting in-app copy.

## What the disclaimer must continue to state (already true today — keep it this way if the app is modified later)

- The app is a wellness/support tool, not a medical device or treatment.
- It does not replace professional medical advice, diagnosis, or treatment.
- Health/recovery information shown (the milestone timeline) is
  educational and general, not personalized medical guidance.
- Users with medical concerns, or considering nicotine replacement
  therapy or cessation medication, should consult a qualified healthcare
  professional.
- The app does not guarantee any specific outcome (weight, health
  improvement, successful cessation, etc.) — confirmed: no such
  guarantee language exists anywhere in `src/constants/` or any screen.

## Where else this disclaimer should appear (recommendations, not yet implemented)

1. **Play Store listing full description** — a short version belongs at
   the end of `PLAY_STORE_LISTING.md`'s full description (already
   included there).
2. **Onboarding** — consider adding a brief, non-blocking disclaimer line
   to the Welcome screen (`app/(onboarding)/welcome.tsx`) or Account
   screen so it's seen before first real use, not just buried in
   Settings. **Not currently present at onboarding** — flagged as a
   `RECOMMENDED, NOT YET IMPLEMENTED` addition if you want it surfaced
   earlier than Settings.
3. **Privacy policy page** — should cross-reference this disclaimer (see
   `PRIVACY_POLICY_REQUIREMENTS.md`).

## What to avoid (confirmed: the app does not currently do any of this — keep it that way)

- No claims like "guaranteed to help you quit," "clinically proven,"
  "cures nicotine addiction," or similar absolute/medical-treatment
  language in any marketing copy you write for the Play Store listing.
- No implication that the app is a substitute for nicotine replacement
  therapy, prescription cessation medication, or professional counseling.
- No specific numeric health claims not already present in the vetted
  `HEALTH_MILESTONES` content (e.g. don't add "reduces cancer risk by
  X%" without a citable, individually-reviewed source — the existing
  milestone copy was deliberately written to avoid this trap).

# UI / UX CHANGELOG — Quit Smoking Coach

**Date:** 2026-12-03

---

## Design Direction (retained & refined)

- **Foundation:** Deep slate / charcoal surfaces with emerald–teal primary accent (already aligned with premium wellness apps).  
- **Typography:** Hierarchical variants (`display`, `h1`–`h3`, `body`, `caption`, `statNumber`).  
- **Components:** Shared `Screen`, `Card`, `Button`, `Text`, `StatCard`, `ProgressRing`, Lucide icons.  
- **Themes:** Automatic light / dark with consistent tokens.

The existing visual language already matched the requested “premium health & wellness SaaS” aesthetic; changes focused on consistency and hierarchy rather than a full re-skin.

---

## Changes Applied This Pass

| Area | Change |
|------|--------|
| Button | Primary and danger colors now use theme tokens instead of hard-coded hex values. Improves dark-mode contrast and maintainability. |
| Home loading state | Replaced single-line text with a centered, explanatory loading view (title + description). |
| Crisis language (Coach) | Expanded detection phrases for clearer safety coverage (UI impact: more reliable crisis reply path). |

---

## Existing Strengths Preserved

- Clear primary action on Home: “I’m having a craving” (danger variant).  
- Smoke-free timer card, level badge, next-milestone progress ring.  
- Stat cards for cigarettes avoided, money saved, streak, today’s cravings.  
- Goal / intention card with progress.  
- Daily motivational quote card.  
- Premium upsell only for free users.  
- Banner ads only for free users and never inside craving / auth / onboarding.  
- Consistent modal presentation for craving and log screens.  
- App Lock screen and privacy overlay for sensitive moments.

---

## Recommended Follow-up Polish (not blocking)

1. Add subtle skeleton / shimmer for dashboard stats while loading.  
2. Empty states for journal, goals, and achievements with illustration or calm illustration + CTA.  
3. Slightly larger hit targets on secondary row buttons if accessibility audit requests it.  
4. Review Progress tab density — consider progressive disclosure for long milestone lists.  
5. Onboarding chrome: ensure step dots and back navigation feel continuous.  
6. Replace any remaining default Expo splash branding if a custom brand mark is supplied by owner.

---

## Design System Notes

- Tokens live in `src/theme/tokens.ts`.  
- Prefer `useAppTheme()` over raw palette values in new screens.  
- New components should live under `src/components/ui` or feature-specific folders to avoid duplication.

No screens were deleted. No placeholder “Lorem” text or non-functional buttons were introduced.

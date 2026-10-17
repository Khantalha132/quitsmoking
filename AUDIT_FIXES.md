# Audit fixes

1. **DB init race** (`client.ts`): concurrent `getDb()` calls opened several connections and ran migration in parallel. Now memoised.
2. **Reset progress / Delete account** (`settings/index.tsx`): achievements never re-seeded after wipe (cached seed flag); delete left email/password + session token in SecureStore. Both fixed, with error handling.
3. **Statistics tab** (`statsService.ts`): "avoided"/"money" ignored the selected range and manual logged cigarettes weren't counted as smoked. Now range-scoped and consistent with the dashboard.
4. **Cravings 7-day chart** (`cravings.tsx`): used only the 10 most recent cravings; now uses all.
5. **Number inputs** (`NumberField.tsx`): couldn't type decimals (e.g. 12.50). Fixed.
6. **"Quit today"** (`quit-date.tsx`): used the app-launch timestamp; now uses the moment you continue.
7. **Dashboard staleness** (`useDashboardStats.ts`): refreshes on screen focus; guards setState after unmount.
8. **Quit plan switch** (`quitPlanRepository.ts`): deactivate+insert now in one transaction.
9. **Notifications** (`notificationService.ts`): midnight reminder became 08:00; turning reminders off didn't cancel when permission was denied.
10. **Goals** (`goalsRepository.ts`): `completed_at` now cleared when a goal is resumed. Data export now includes `user_goals`.
11. **Journal**: blank title on edit now becomes "Untitled".
12. **Backend**: JWT algorithm pinned to HS256; optional `TRUST_PROXY` so rate limits work behind a proxy.

Tests: `tests/integration/auditFixes.test.ts` added.

## Not changed (needs your decision)
- `FREE_JOURNAL_ENTRY_LIMIT` is defined but never enforced.
- Email/password is stored in plaintext in SecureStore (device-local; consider hashing).
- Achievements table has no `user_id` (fine for the single-profile design).

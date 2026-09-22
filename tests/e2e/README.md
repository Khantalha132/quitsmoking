# E2E Tests (Maestro)

These are **Maestro** flow files — YAML-based E2E tests that drive the real
app (built via `eas build` or `expo run:ios` / `expo run:android`) the same
way a user would: tapping, typing, and asserting on visible text.

Maestro was chosen over Detox for this project because it needs no native
build step to *write* or *review* tests (unlike Detox, which requires a
compiled test binary), works identically against iOS and Android, and reads
close to plain English — useful for a health app where product/QA sign-off
on user journeys matters as much as engineering coverage.

## Setup (one-time, on a machine with a simulator/emulator or device)

```bash
curl -Ls "https://get.maestro.mobile.dev" | bash
export PATH="$PATH:$HOME/.maestro/bin"
maestro --version
```

## Running

```bash
# Build a dev/preview client first (see README.md → EAS Build)
eas build --profile preview --platform ios
# or run locally:
npx expo run:ios   # / run:android

# Then run all flows against the running app:
maestro test tests/e2e/flows
```

## Flows included

| File | Journey |
|---|---|
| `onboarding.yaml` | Fresh install → complete 5-step onboarding → lands on Home |
| `log-cigarette.yaml` | Home → log a cigarette with trigger/mood → verify it appears in stats |
| `craving-mode.yaml` | Home → "CRAVING NOW?" → breathing exercise → "Craving Passed" |
| `relapse-flow.yaml` | Craving mode → "I Smoked" → select trigger → "Start Fresh" → back on Home with a reset streak |
| `journal-entry.yaml` | Journal tab → create entry → edit it → delete it |

Each flow is intentionally scoped to one user journey so failures are easy
to localize. Add new flows here as features are added — one YAML file per
journey, named after the journey.

## CI

These are **not** run in the same CI job as `npm test` (unit) or
`npm run test:integration`, since they require a real simulator/device and
a built app binary. Wire them into a separate CI stage after your EAS
build step, e.g. a GitHub Actions job using `mobile-dev-inc/action-maestro-cloud`
or a self-hosted runner with a simulator.

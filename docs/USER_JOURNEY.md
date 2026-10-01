# User journey

## First launch

1. **Welcome** — Get Started | Log In  
2. **Smoking info** — cigarettes/day, pack cost, years  
3. **Motivation** — reasons for quitting  
4. **Quit date** — when the smoke-free clock starts  
5. **Account (optional)** — email or continue as guest  
6. **Home** — Day 0+ dashboard  

**Log In** → email or **phone SMS** (if auth API configured) → Home (onboarding marked complete).

## Daily loop

| Moment | Action |
|--------|--------|
| Morning | Open Home → streak, money, cigarettes, milestone, goal |
| Craving | **I’m having a craving** → breathing / timer / resist |
| Logging | Log cigarette or journal entry |
| Evening | Progress / goals / achievements |

## Goals

**Progress → Goals**

- Add from presets or custom (type, title, target)  
- Edit · Pause · Resume · Complete · Delete (confirm)  
- Free: up to 3 active goals · Premium: unlimited  

## Premium

Home or Profile → **Premium** → benefits → **Unlock $4.99** → Play Billing (native build) → ads off, features unlocked.  
**Restore purchases** available on the same screen.

## Security

- **Settings → App Lock** — require biometrics/PIN on open  
- Grace: Immediately / 1 min / 5 min after background  
- Privacy cover in app switcher always on  
- Export / delete account may require biometric confirmation  

## Account

- Local email account on device  
- Phone OTP via Twilio (production backend)  
- Logout, delete all local data (Settings / Profile)

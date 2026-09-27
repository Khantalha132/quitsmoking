# Production Final Checklist

- [ ] Run `npm install`
- [ ] Run `npx expo-doctor` and resolve all checks
- [ ] Run `npx tsc --noEmit`
- [ ] Run `npx expo start --clear`
- [ ] Test light and dark themes
- [ ] Test create/edit/delete savings goals
- [ ] Test create/edit/delete journal entries
- [ ] Test account creation and sign-in
- [ ] Configure real Google Play one-time product `quit_smoking_premium_lifetime` at $4.99
- [ ] Configure real AdMob App ID/ad units
- [ ] Add privacy policy URL and Play Data Safety answers
- [ ] Run EAS development/preview build on a physical Android device
- [ ] Build production AAB and test through Play internal testing

The app's local Premium unlock must not be used as the final payment verification mechanism.

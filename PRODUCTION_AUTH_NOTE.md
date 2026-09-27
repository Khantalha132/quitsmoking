# Authentication

The current build provides a functional email/password account flow using Expo SecureStore for device-local credentials. It is intentionally offline and does not claim cloud synchronization.

Before promising cross-device accounts, account recovery, or server-side identity, connect a production auth backend (Supabase/Firebase/custom API), then migrate the AuthProvider without changing the UI contract.

Google Play monetization does not require an account. Keep guest mode available.

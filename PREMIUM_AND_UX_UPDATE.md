# Premium + UX update

- Added a dedicated Premium screen with a $4.99 one-time lifetime unlock UI.
- Added a local functional premium unlock/restore flow for development and QA.
- Added global toast notifications for save/delete/update/unlock actions.
- Journal now has explicit Save Changes/Delete Entry controls when editing.
- Savings Goals show a visible delete action and confirmation dialog; save/delete actions show toasts.
- Existing light/dark/system theme remains supported and the new UI uses theme tokens.

## Important billing note
The current unlock provider is local so the complete UX can be tested immediately. Before Google Play/App Store release, replace `LocalSubscriptionProvider.purchase()` with the platform billing provider and create the product ID `quit_smoking_premium_lifetime` at USD 4.99 (or the local equivalent). Never ship a client-only unlock as the production payment mechanism.

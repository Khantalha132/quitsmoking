import { getSetting, setSetting } from "../database/settingsRepository";
import type { SubscriptionState } from "../../types/models";

export const PREMIUM_FEATURES = [
  "advanced_analytics",
  "ai_craving_coach",
  "unlimited_journal",
  "advanced_reports",
  "cloud_sync",
  "personalized_plans",
  "advanced_achievements",
  "custom_reminders",
] as const;

export type PremiumFeature = (typeof PREMIUM_FEATURES)[number];

export const FREE_JOURNAL_ENTRY_LIMIT = 10;
export const PREMIUM_PRODUCT_ID = "quit_smoking_premium_lifetime";
export const PREMIUM_PRICE_USD = 4.99;
export const PREMIUM_SETUP_FEE_LABEL = "$4.99 one-time setup fee";

/**
 * Billing-provider-agnostic subscription contract. Implement this against
 * RevenueCat (recommended) or another provider by calling their SDK inside
 * these methods — no payment credentials are hardcoded anywhere in the
 * app; the API key is supplied at runtime via app config / env, see
 * .env.example (EXPO_PUBLIC_REVENUECAT_API_KEY).
 */
export interface SubscriptionProvider {
  getState(): Promise<SubscriptionState>;
  purchase(productId: string): Promise<SubscriptionState>;
  restorePurchases(): Promise<SubscriptionState>;
}

const STORAGE_KEY = "qs.subscription.state";

/**
 * Local stub provider used until RevenueCat (or similar) is wired up.
 * Lets the app be built, run, and tested end-to-end with a working
 * premium/free gate today, and swapped for a real provider later without
 * touching any screen code — screens only ever call `subscriptionService`.
 */
class LocalSubscriptionProvider implements SubscriptionProvider {
  async getState(): Promise<SubscriptionState> {
    const saved = await getSetting<SubscriptionState>(STORAGE_KEY);
    return (
      saved ?? {
        isPremium: false,
        productId: null,
        expiresAt: null,
        willRenew: false,
      }
    );
  }

  async purchase(productId: string): Promise<SubscriptionState> {
    // TODO(production): replace with Purchases.purchaseProduct(productId)
    // from react-native-purchases (RevenueCat) once billing is configured.
    const state: SubscriptionState = {
      isPremium: true,
      productId,
      expiresAt: null,
      willRenew: true,
    };
    await setSetting(STORAGE_KEY, state);
    return state;
  }

  async restorePurchases(): Promise<SubscriptionState> {
    return this.getState();
  }
}

export const subscriptionService: SubscriptionProvider = new LocalSubscriptionProvider();

export async function getPremiumState(): Promise<SubscriptionState> {
  return subscriptionService.getState();
}

/** One-time lifetime unlock. The current provider persists the unlock locally.
 * Replace LocalSubscriptionProvider.purchase with Google Play/App Store billing
 * before publishing paid purchases; the product id and UI contract stay the same. */
export async function unlockPremium(): Promise<SubscriptionState> {
  return subscriptionService.purchase(PREMIUM_PRODUCT_ID);
}

export function isFeatureGated(feature: PremiumFeature, isPremium: boolean): boolean {
  return !isPremium && PREMIUM_FEATURES.includes(feature);
}

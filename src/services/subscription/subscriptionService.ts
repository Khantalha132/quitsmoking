import { Platform } from "react-native";
import Constants from "expo-constants";
import { getSetting, setSetting } from "../database/settingsRepository";
import { getOrCreateLocalUser, updateUser } from "../database/userRepository";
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
export const PREMIUM_SETUP_FEE_LABEL =
  "$4.99 one-time lifetime unlock — full Premium, no subscription";
export const PREMIUM_ENTITLEMENT_ID = "premium";

const STORAGE_KEY = "qs.subscription.state";
const RC_KEY =
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY || ""
    : Platform.OS === "android"
      ? process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY || ""
      : "";
const APP_ENV = Constants.expoConfig?.extra?.appEnvironment ?? "development";
const IS_PRODUCTION = APP_ENV === "production";

function isExpoGo(): boolean {
  const env = Constants.executionEnvironment;
  if (env === "storeClient") return true;
  if (Constants.appOwnership === "expo") return true;
  if (env === "standalone" || env === "bare") return false;
  if (env == null && Constants.appOwnership == null) return true;
  return false;
}

export interface SubscriptionProvider {
  getState(): Promise<SubscriptionState>;
  purchase(productId: string): Promise<SubscriptionState>;
  restorePurchases(): Promise<SubscriptionState>;
}

function stateFromActive(active: boolean): SubscriptionState {
  return {
    isPremium: active,
    productId: active ? PREMIUM_PRODUCT_ID : null,
    expiresAt: null,
    willRenew: false,
  };
}

/** Lazy-load RevenueCat only when the native module is present. */
function getPurchases(): any | null {
  if (Platform.OS === "web" || isExpoGo()) return null;
  try {
    const { TurboModuleRegistry } = require("react-native");
    if (TurboModuleRegistry.get("RNPurchases") == null) return null;
    return require("react-native-purchases").default ?? require("react-native-purchases");
  } catch {
    return null;
  }
}

class RevenueCatProvider implements SubscriptionProvider {
  private configured = false;

  private async configure() {
    if (Platform.OS === "web") {
      throw new Error("In-app purchases are only available on Android/iOS.");
    }
    if (!RC_KEY) {
      throw new Error(
        "Premium billing is not configured yet. Add the RevenueCat public SDK key before publishing."
      );
    }
    const Purchases = getPurchases();
    if (!Purchases) {
      throw new Error(
        "Purchases native module is unavailable. Use a development build or production binary, not Expo Go."
      );
    }
    if (!this.configured) {
      await Purchases.configure({ apiKey: RC_KEY });
      this.configured = true;
    }
    const user = await getOrCreateLocalUser();
    try {
      await Purchases.logIn(user.id);
    } catch {
      /* anonymous RevenueCat user is still valid */
    }
  }

  async getState() {
    await this.configure();
    const Purchases = getPurchases()!;
    const info = await Purchases.getCustomerInfo();
    const active = !!info.entitlements.active[PREMIUM_ENTITLEMENT_ID];
    return stateFromActive(active);
  }

  async purchase(productId: string) {
    await this.configure();
    const Purchases = getPurchases()!;
    const offerings = await Purchases.getOfferings();
    const offering = offerings.current;
    if (!offering) {
      throw new Error("Premium offering is not configured in RevenueCat.");
    }
    const pkg = offering.availablePackages.find(
      (p: any) => p.product.identifier === productId
    );
    if (!pkg) {
      throw new Error(
        `RevenueCat product ${productId} is not attached to the current offering.`
      );
    }
    const result = await Purchases.purchasePackage(pkg);
    const active = !!result.customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID];
    if (!active) {
      throw new Error(
        "Purchase completed but the Premium entitlement was not activated."
      );
    }
    return stateFromActive(true);
  }

  async restorePurchases() {
    await this.configure();
    const Purchases = getPurchases()!;
    const info = await Purchases.restorePurchases();
    return stateFromActive(!!info.entitlements.active[PREMIUM_ENTITLEMENT_ID]);
  }
}

class LocalPreviewProvider implements SubscriptionProvider {
  async getState(): Promise<SubscriptionState> {
    if (IS_PRODUCTION) return stateFromActive(false);
    return (
      (await getSetting<SubscriptionState>(STORAGE_KEY)) ?? {
        isPremium: false,
        productId: null,
        expiresAt: null,
        willRenew: false,
      }
    );
  }
  async purchase(productId: string): Promise<SubscriptionState> {
    if (IS_PRODUCTION) {
      throw new Error(
        "Real Google Play/App Store billing must be configured before production purchases are enabled."
      );
    }
    const state = {
      isPremium: true,
      productId,
      expiresAt: null,
      willRenew: false,
    } satisfies SubscriptionState;
    await setSetting(STORAGE_KEY, state);
    return state;
  }
  async restorePurchases() {
    return this.getState();
  }
}

// Prefer RevenueCat only when we have a key AND we are not in Expo Go.
// Expo Go always falls back to local preview so the app still launches.
export const subscriptionService: SubscriptionProvider =
  RC_KEY && !isExpoGo() ? new RevenueCatProvider() : new LocalPreviewProvider();


export interface PremiumProductInfo {
  productId: string;
  /** Localized price from the store, e.g. "$4.99", "€4.99", "₹399" */
  priceString: string | null;
  title: string | null;
  description: string | null;
  available: boolean;
  billingAvailable: boolean;
  message?: string;
}

/**
 * Fetch the store product so UI shows Play-localized price, not a hard-coded currency.
 */
export async function getPremiumProductInfo(): Promise<PremiumProductInfo> {
  const fallback: PremiumProductInfo = {
    productId: PREMIUM_PRODUCT_ID,
    priceString: null,
    title: "Quit Smoking Coach Premium",
    description: "Lifetime unlock — remove ads and unlock premium features",
    available: false,
    billingAvailable: false,
  };

  if (Platform.OS === "web" || isExpoGo()) {
    return {
      ...fallback,
      message:
        "In-app purchases require a Google Play build. Use a development or production binary.",
    };
  }
  if (!RC_KEY) {
    return {
      ...fallback,
      message:
        `Billing is not configured. Add the RevenueCat public SDK key for ${Platform.OS} and connect product ${PREMIUM_PRODUCT_ID}.`,
    };
  }

  try {
    const Purchases = getPurchases();
    if (!Purchases) {
      return {
        ...fallback,
        message:
          "Google Play billing is currently unavailable. Please check your Google Play account and try again.",
      };
    }
    await Purchases.configure({ apiKey: RC_KEY });
    const offerings = await Purchases.getOfferings();
    const offering = offerings.current;
    if (!offering) {
      return {
        ...fallback,
        billingAvailable: true,
        message: "Premium offering is not configured in RevenueCat.",
      };
    }
    const pkg = offering.availablePackages.find(
      (p: { product?: { identifier?: string } }) =>
        p.product?.identifier === PREMIUM_PRODUCT_ID
    );
    if (!pkg?.product) {
      return {
        ...fallback,
        billingAvailable: true,
        message: `Product ${PREMIUM_PRODUCT_ID} is not attached to the current RevenueCat offering.`,
      };
    }
    const product = pkg.product;
    return {
      productId: product.identifier,
      priceString: product.priceString ?? null,
      title: product.title ?? null,
      description: product.description ?? null,
      available: true,
      billingAvailable: true,
    };
  } catch (e) {
    return {
      ...fallback,
      message:
        e instanceof Error
          ? e.message
          : "Google Play billing is currently unavailable. Please check your Google Play account and try again.",
    };
  }
}

export async function getPremiumState() {
  const state = await subscriptionService.getState();
  const user = await getOrCreateLocalUser();
  await updateUser(user.id, { isPremium: state.isPremium });
  return state;
}

export async function unlockPremium() {
  const state = await subscriptionService.purchase(PREMIUM_PRODUCT_ID);
  const user = await getOrCreateLocalUser();
  await updateUser(user.id, { isPremium: state.isPremium });
  return state;
}

export async function restorePremium() {
  const state = await subscriptionService.restorePurchases();
  const user = await getOrCreateLocalUser();
  await updateUser(user.id, { isPremium: state.isPremium });
  return state;
}

export function isFeatureGated(feature: PremiumFeature, isPremium: boolean): boolean {
  return !isPremium && PREMIUM_FEATURES.includes(feature);
}

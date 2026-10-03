import React, { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Check, ChevronLeft, Crown } from "lucide-react-native";
import { Screen } from "../src/components/ui/Screen";
import { Text } from "../src/components/ui/Text";
import { Card } from "../src/components/ui/Card";
import { Button } from "../src/components/ui/Button";
import { useAppTheme } from "../src/theme/ThemeProvider";
import { useToast } from "../src/components/ui/Toast";
import {
  getPremiumState,
  getPremiumProductInfo,
  unlockPremium,
  restorePremium,
  PREMIUM_PRODUCT_ID,
  type PremiumProductInfo,
} from "../src/services/subscription/subscriptionService";
import type { SubscriptionState } from "../src/types/models";

const FEATURES = [
  "Remove all advertisements",
  "Advanced progress statistics",
  "Unlimited goals",
  "Advanced craving tools",
  "Detailed history & insights",
  "Premium insights",
  "Future premium features included",
];

export default function PremiumScreen() {
  const { colors, spacing } = useAppTheme();
  const { showToast } = useToast();
  const [state, setState] = useState<SubscriptionState | null>(null);
  const [product, setProduct] = useState<PremiumProductInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const refresh = useCallback(async () => {
    const [s, p] = await Promise.all([getPremiumState(), getPremiumProductInfo()]);
    setState(s);
    setProduct(p);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleUnlock = async () => {
    setLoading(true);
    try {
      const next = await unlockPremium();
      setState(next);
      showToast("Premium unlocked. Ads removed and features enabled.");
      await refresh();
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.message
          : "Google Play billing is currently unavailable. Please check your Google Play account and try again.";
      // User cancellation should not panic
      if (/cancel/i.test(msg)) {
        showToast("Purchase cancelled.", "info");
      } else {
        showToast(msg, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const next = await restorePremium();
      setState(next);
      showToast(
        next.isPremium ? "Premium access restored." : "No premium purchase found for this Google account.",
        next.isPremium ? "success" : "info"
      );
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Restore failed. Please try again.", "error");
    } finally {
      setRestoring(false);
    }
  };

  const priceLabel = product?.priceString || "Price from Google Play";
  const buyLabel = product?.priceString
    ? `Buy Premium — ${product.priceString}`
    : "Buy Premium";

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Close">
            <ChevronLeft size={24} color={colors.textPrimary} />
          </Pressable>
          <Text variant="h1">Premium</Text>
        </View>

        <Card
          style={{
            alignItems: "center",
            gap: spacing.md,
            backgroundColor: colors.primaryMuted,
          }}
        >
          <Crown size={42} color={colors.primary} />
          <Text variant="h1" style={{ textAlign: "center" }}>
            Quit Smoking Coach Premium
          </Text>
          <Text color="secondary" style={{ textAlign: "center" }}>
            Unlock your complete smoke-free journey. One-time lifetime access — not a subscription.
          </Text>
          <Text variant="display" color="primary">
            {priceLabel}
          </Text>
          <Text variant="caption" color="secondary" style={{ textAlign: "center" }}>
            Price shown in your Google Play currency. Product: {PREMIUM_PRODUCT_ID}
          </Text>
        </Card>

        <Card style={{ gap: spacing.md }}>
          <Text variant="h2">Everything unlocked</Text>
          {FEATURES.map((feature) => (
            <View
              key={feature}
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}
            >
              <Check size={19} color={colors.success} />
              <Text style={{ flex: 1 }}>{feature}</Text>
            </View>
          ))}
        </Card>

        {state?.isPremium ? (
          <Card style={{ gap: spacing.sm, borderColor: colors.success, borderWidth: 1 }}>
            <Text variant="h2" color="primary">
              Premium is active
            </Text>
            <Text color="secondary">Lifetime unlock is enabled on this Google Play account.</Text>
          </Card>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Button label={buyLabel} onPress={handleUnlock} loading={loading} />
            {product?.message && !product.available ? (
              <Text variant="caption" color="secondary" style={{ textAlign: "center" }}>
                {product.message}
              </Text>
            ) : null}
          </View>
        )}

        <Button
          label="Restore purchases"
          variant="secondary"
          onPress={handleRestore}
          loading={restoring}
        />

        <Text variant="caption" color="tertiary" style={{ textAlign: "center" }}>
          Payment is processed by Google Play. We never collect card details in the app. The free
          app remains fully usable; Premium is optional.
        </Text>
      </View>
    </Screen>
  );
}

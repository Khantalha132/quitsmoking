import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Check, ChevronLeft, Crown, RotateCcw } from "lucide-react-native";
import { Screen } from "../src/components/ui/Screen";
import { Text } from "../src/components/ui/Text";
import { Card } from "../src/components/ui/Card";
import { Button } from "../src/components/ui/Button";
import { useAppTheme } from "../src/theme/ThemeProvider";
import { useToast } from "../src/components/ui/Toast";
import { getPremiumState, unlockPremium, restorePremium, PREMIUM_PRICE_USD, PREMIUM_SETUP_FEE_LABEL } from "../src/services/subscription/subscriptionService";
import type { SubscriptionState } from "../src/types/models";

const FEATURES = ["AI Quit Coach", "Advanced analytics & reports", "Unlimited journal", "Personalized quit plans", "Advanced achievements", "Custom reminders", "Cloud sync ready"];

export default function PremiumScreen() {
  const { colors, spacing, radius } = useAppTheme();
  const { showToast } = useToast();
  const [state, setState] = useState<SubscriptionState | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { getPremiumState().then(setState); }, []);
  const handleUnlock = async () => {
    setLoading(true);
    try { const next = await unlockPremium(); setState(next); showToast("Premium unlocked. All premium features are now available."); }
    catch { showToast("Premium unlock failed. Please try again.", "error"); }
    finally { setLoading(false); }
  };
  const handleRestore = async () => { try { const next = await restorePremium(); setState(next); showToast(next.isPremium ? "Premium access restored." : "No premium purchase found.", next.isPremium ? "success" : "info"); } catch (e) { showToast(e instanceof Error ? e.message : "Restore failed. Please try again.", "error"); } };
  return <Screen edges={["top","bottom"]}>
    <View style={{ gap: spacing.xl }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <Pressable onPress={() => router.back()} hitSlop={10}><ChevronLeft size={24} color={colors.textPrimary} /></Pressable>
        <Text variant="h1">Premium</Text>
      </View>
      <Card style={{ alignItems: "center", gap: spacing.md, backgroundColor: colors.primaryMuted }}>
        <Crown size={42} color={colors.primary} />
        <Text variant="h1" style={{ textAlign: "center" }}>Quit Smoking Coach Premium</Text>
        <Text color="secondary" style={{ textAlign: "center" }}>One lifetime unlock. No monthly subscription.</Text>
        <Text variant="display" color="primary">${PREMIUM_PRICE_USD.toFixed(2)}</Text>
        <Text variant="caption" color="secondary">{PREMIUM_SETUP_FEE_LABEL}</Text>
      </Card>
      <Card style={{ gap: spacing.md }}>
        <Text variant="h2">Everything unlocked</Text>
        {FEATURES.map((feature) => <View key={feature} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}><Check size={19} color={colors.success} /><Text style={{ flex: 1 }}>{feature}</Text></View>)}
      </Card>
      {state?.isPremium ? <Card style={{ gap: spacing.sm, borderColor: colors.success, borderWidth: 1 }}><Text variant="h2" color="primary">Premium is active ✓</Text><Text color="secondary">This device has the lifetime premium unlock.</Text></Card> : <Button label={`Unlock Premium — $${PREMIUM_PRICE_USD.toFixed(2)}`} onPress={handleUnlock} loading={loading} />}
      <Button label="Restore Premium" variant="secondary" onPress={handleRestore} />
      <Text variant="caption" color="tertiary" style={{ textAlign: "center" }}>The app remains usable for free. Premium is an optional lifetime upgrade.</Text>
    </View>
  </Screen>;
}

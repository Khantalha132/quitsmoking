import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useAppTheme } from "../../theme/ThemeProvider";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import {
  getAdsModule,
  getBannerUnitId,
  isAdsSupported,
} from "../../services/ads/adMobService";

/**
 * Adaptive banner. Renders nothing in Expo Go, on web, or for Premium users.
 * Safe to place on any screen — zero crash risk.
 */
export function BannerAdSlot() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Defer module check one tick so layout is stable
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  if (!ready) return null;
  if (Platform.OS === "web" || user?.isPremium) return null;
  if (!isAdsSupported()) return null;

  const ads = getAdsModule();
  if (!ads?.BannerAd || !ads?.BannerAdSize) return null;

  const unitId = getBannerUnitId();
  if (!unitId) return null;

  const AdComponent = ads.BannerAd;
  const bannerSize = ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER;

  return (
    <View
      accessible
      accessibilityLabel="Advertisement"
      style={{
        alignItems: "center",
        justifyContent: "center",
        minHeight: 52,
        marginTop: spacing.sm,
        marginBottom: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <AdComponent unitId={unitId} size={bannerSize} />
    </View>
  );
}

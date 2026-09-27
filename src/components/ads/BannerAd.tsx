import React from 'react';
import { Platform, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';
import { useCurrentUser } from '../../hooks/useCurrentUser';

const PROD_BANNER_ID = process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID;

// Google Mobile Ads is a native module and is not included in Expo Go.
// Load it only when the component is actually rendered in a native build.
// This lets Expo Go run the rest of the app without RNGoogleMobileAdsModule.
function getAdsModule(): any | null {
  if (Platform.OS === 'web') return null;

  try {
    return require('react-native-google-mobile-ads');
  } catch {
    return null;
  }
}

export function BannerAdSlot() {
  const { colors, spacing } = useAppTheme();
  const { user } = useCurrentUser();

  if (Platform.OS === 'web' || user?.isPremium) return null;

  const ads = getAdsModule();
  if (!ads?.BannerAd || !ads?.BannerAdSize) return null;

  const unitId = PROD_BANNER_ID || ads.TestIds?.BANNER;
  if (!unitId) return null;

  const AdComponent = ads.BannerAd;
  const bannerSize = ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER;

  return (
    <View
      accessible
      accessibilityLabel="Advertisement"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        marginTop: spacing.sm,
        marginBottom: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <AdComponent unitId={unitId} size={bannerSize} />
    </View>
  );
}

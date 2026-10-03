const isProduction = process.env.APP_ENV === "production";
const androidAdMobAppId =
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID ||
  "ca-app-pub-3940256099942544~3347511713";
const iosAdMobAppId =
  process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID ||
  "ca-app-pub-3940256099942544~1458002511";
const revenueCatKey =
  process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY ||
  process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY ||
  "";

if (isProduction && androidAdMobAppId === "ca-app-pub-3940256099942544~3347511713") {
  throw new Error(
    "Production build blocked: set EXPO_PUBLIC_ADMOB_ANDROID_APP_ID to your real AdMob App ID."
  );
}
if (isProduction && !revenueCatKey) {
  throw new Error(
    "Production build blocked: set EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY so Premium purchases are real."
  );
}

module.exports = {
  expo: {
    name: "Quit Smoking Coach",
    slug: "quit-smoking-coach",
    version: "1.0.0",
    scheme: "quitsmoking",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.quitsmoking.coach",
      buildNumber: "1",
      infoPlist: {
        NSUserTrackingUsageDescription:
          "Used only if you enable optional cloud sync analytics. Never required to use the app.",
        NSFaceIDUsageDescription:
          "Used only if you enable the optional App Lock setting, to unlock the app with Face ID.",
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      package: "com.quitsmoking.coach",
      versionCode: 1,
      adaptiveIcon: {
        backgroundColor: "#059669",
        foregroundImage: "./assets/android-icon-foreground.png",
        backgroundImage: "./assets/android-icon-background.png",
        monochromeImage: "./assets/android-icon-monochrome.png",
      },
      permissions: [
        "RECEIVE_BOOT_COMPLETED",
        "USE_BIOMETRIC",
        "USE_FINGERPRINT",
        "VIBRATE",
      ],
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro",
    },
    plugins: [
      "expo-router",
      "@react-native-google-signin/google-signin",
      [
        "react-native-fbsdk-next",
        {
          appID: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || "0",
          clientToken: process.env.EXPO_PUBLIC_FACEBOOK_CLIENT_TOKEN || "",
          displayName: "Quit Smoking Coach",
          scheme: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID
            ? `fb${process.env.EXPO_PUBLIC_FACEBOOK_APP_ID}`
            : "fb0",
        },
      ],
      "expo-sqlite",
      "expo-secure-store",
      "expo-local-authentication",
      [
        "expo-notifications",
        { icon: "./assets/icon.png", color: "#059669" },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#059669",
        },
      ],
      [
        "react-native-google-mobile-ads",
        {
          androidAppId: androidAdMobAppId,
          iosAppId: iosAdMobAppId,
          userTrackingUsageDescription:
            "This identifier may be used to deliver more relevant ads and measure advertising performance.",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      monetization: {
        admobConfigured:
          androidAdMobAppId !== "ca-app-pub-3940256099942544~3347511713",
        revenueCatConfigured: !!process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY,
        googleAuthConfigured: !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        facebookConfigured: !!process.env.EXPO_PUBLIC_FACEBOOK_APP_ID,
      },
    },
  },
};

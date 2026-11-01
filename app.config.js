const isProduction =
  process.env.APP_ENV === "production" ||
  process.env.EAS_BUILD_PROFILE === "production";

const buildPlatform =
  process.env.EAS_BUILD_PLATFORM === "ios" ? "ios" : "android";

// Google test AdMob App IDs
const testAndroidAdMobAppId = "ca-app-pub-3940256099942544~3347511713";
const testIosAdMobAppId = "ca-app-pub-3940256099942544~1458002511";

const googleTestAdMobAppIds = new Set([
  testAndroidAdMobAppId,
  testIosAdMobAppId,
]);

// AdMob App IDs
const androidAdMobAppId =
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID || testAndroidAdMobAppId;

const iosAdMobAppId =
  process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || testIosAdMobAppId;

// Android AdMob units (legacy unsuffixed names kept as fallbacks)
const androidAdUnitIds = {
  banner:
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_UNIT_ID ||
    process.env.EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID,
  interstitial:
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL_UNIT_ID ||
    process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID,
  rewarded:
    process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_UNIT_ID ||
    process.env.EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID,
};

// iOS AdMob units
const iosAdUnitIds = {
  banner: process.env.EXPO_PUBLIC_ADMOB_IOS_BANNER_UNIT_ID,
  interstitial: process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL_UNIT_ID,
  rewarded: process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_UNIT_ID,
};

const targetAdMobAppId =
  buildPlatform === "ios" ? iosAdMobAppId : androidAdMobAppId;

const targetAdUnitIds =
  buildPlatform === "ios" ? iosAdUnitIds : androidAdUnitIds;

// Google test AdMob Unit IDs
const googleTestAdUnitIds = new Set([
  "ca-app-pub-3940256099942544/6300978111",
  "ca-app-pub-3940256099942544/1033173712",
  "ca-app-pub-3940256099942544/5224354917",
]);

// RevenueCat
const revenueCatKey =
  buildPlatform === "ios"
    ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY
    : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

// Facebook is optional
const facebookAppId = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID;
const facebookClientToken = process.env.EXPO_PUBLIC_FACEBOOK_CLIENT_TOKEN;

// EAS project ID (set by `eas init` / `eas build`)
const easProjectId = "8d6df79d-1e38-4596-b082-9be3eb6b29da";

// Production validation
if (isProduction && googleTestAdMobAppIds.has(targetAdMobAppId)) {
  throw new Error(
    `Production ${buildPlatform} build blocked: Configure a real AdMob App ID.`
  );
}

if (isProduction) {
  const missingAdUnits = Object.entries(targetAdUnitIds)
    .filter(([, value]) => !value || googleTestAdUnitIds.has(value))
    .map(([format]) => format);

  if (missingAdUnits.length > 0) {
    throw new Error(
      `Production ${buildPlatform} build blocked: Configure real AdMob ${missingAdUnits.join(", ")} unit IDs.`
    );
  }
}

if (isProduction && !revenueCatKey) {
  throw new Error(
    `Production ${buildPlatform} build blocked: Configure the RevenueCat API key.`
  );
}

// Expo configuration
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
      "expo-sharing",
      "@react-native-community/datetimepicker",
      "expo-font",
      "expo-status-bar",
      "expo-sqlite",
      "expo-secure-store",
      "expo-local-authentication",

      // Facebook plugin is included only when a real App ID exists.
      ...(facebookAppId
        ? [
            [
              "react-native-fbsdk-next",
              {
                appID: facebookAppId,
                clientToken: facebookClientToken || "",
                displayName: "Quit Smoking Coach",
                scheme: `fb${facebookAppId}`,
              },
            ],
          ]
        : []),

      [
        "expo-notifications",
        {
          icon: "./assets/icon.png",
          color: "#059669",
        },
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

      // Injects the AdMob APPLICATION_ID into AndroidManifest / Info.plist.
      // Requires a dev or production build (not Expo Go).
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
      eas: {
        projectId: easProjectId,
      },

      appEnvironment: process.env.APP_ENV || "development",

      monetization: {
        admobConfigured:
          !googleTestAdMobAppIds.has(targetAdMobAppId) &&
          Object.values(targetAdUnitIds).every(
            (unitId) => !!unitId && !googleTestAdUnitIds.has(unitId)
          ),

        revenueCatConfigured: !!revenueCatKey,

        googleAuthConfigured: !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,

        facebookConfigured: !!facebookAppId,
      },
    },
  },
};
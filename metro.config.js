const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const { resolve } = require("metro-resolver");

const config = getDefaultConfig(__dirname);

/** Packages that ship native codegen and break the web bundle. */
const NATIVE_ONLY = new Set([
  "react-native-google-mobile-ads",
  "react-native-purchases",
  "@react-native-google-signin/google-signin",
  "react-native-fbsdk-next",
]);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && NATIVE_ONLY.has(moduleName)) {
    // Empty module — import resolves to nothing, no native code on web.
    return { type: "empty" };
  }
  return resolve(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./src/theme/global.css" });

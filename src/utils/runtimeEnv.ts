import Constants from "expo-constants";

/**
 * True when running inside Expo Go (not a dev client or store build).
 * Native modules like AdMob / full expo-notifications must not load here.
 */
export function isExpoGo(): boolean {
  try {
    if (Constants.appOwnership === "expo") return true;
    const env = (Constants as { executionEnvironment?: string }).executionEnvironment;
    if (env === "storeClient") return true;
    // Extra signal used by some Expo versions
    const expoConfig = Constants.expoConfig as { hostUri?: string } | null;
    if (
      typeof Constants.executionEnvironment === "undefined" &&
      Constants.appOwnership == null &&
      // Heuristic: Expo Go often has no installationId in the same way — skip
      false
    ) {
      return false;
    }
  } catch {
    /* ignore */
  }
  return false;
}

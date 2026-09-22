/**
 * Jest config for React Native component / integration tests
 * (tests/integration/**). Uses the jest-expo preset so RN components,
 * Expo modules, and native mocks resolve correctly.
 *
 * NOTE: as of this writing, jest-expo@57.0.4's own transitive deps
 * (jest-environment-jsdom@29.7.0, @jest/globals@29.7.0) are pinned
 * behind jest 30, which can throw
 * "this._moduleMocker.clearMocksOnScope is not a function" in some
 * npm install orderings. If you hit that, either:
 *   1) `npm install jest@^29 --save-dev --legacy-peer-deps`, or
 *   2) wait for an updated jest-expo release for Expo SDK 57 that
 *      aligns its jest-environment-* deps with jest 30.
 * This does not affect `npm test` (the pure-logic unit suite), which
 * runs fine on jest 30 via ts-jest.
 */
module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind)",
  ],
  testMatch: ["<rootDir>/tests/integration/**/*.test.tsx", "<rootDir>/tests/integration/**/*.test.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

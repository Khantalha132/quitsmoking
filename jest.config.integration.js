/**
 * Jest config for React Native component / integration tests
 * (tests/integration/**). Uses jest-expo for React Native and Expo
 * compatibility, with a real in-memory Node SQLite adapter for repositories.
 *
 * The SQLite adapter requires Node.js 22.5 or later (`node:sqlite`).
 */
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/tests/integration/setup.ts"],
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind)",
  ],
  testMatch: ["<rootDir>/tests/integration/**/*.test.tsx", "<rootDir>/tests/integration/**/*.test.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^expo-sqlite$": "<rootDir>/tests/mocks/expo-sqlite.ts",
  },
};

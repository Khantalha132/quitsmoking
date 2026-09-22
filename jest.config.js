/**
 * Primary Jest config for pure-logic unit tests (tests/unit/**).
 * These test files never import React Native or Expo modules directly,
 * so they run under plain ts-jest + Node — fast, and sidesteps the
 * jest-expo <-> jest 30 version friction documented in README.md.
 *
 * Component/integration tests that need React Native rendering use
 * jest.config.integration.js (jest-expo preset) instead — run via
 * `npm run test:integration`.
 */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testMatch: ["<rootDir>/tests/unit/**/*.test.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  collectCoverageFrom: ["src/utils/**/*.ts", "src/constants/**/*.ts"],
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.jest.json" }],
  },
};

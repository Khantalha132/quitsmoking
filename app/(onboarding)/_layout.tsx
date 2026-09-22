import React from "react";
import { Stack } from "expo-router";
import { OnboardingProvider } from "../../src/features/onboarding/OnboardingContext";

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="smoking-info" />
        <Stack.Screen name="motivation" />
        <Stack.Screen name="quit-date" />
        <Stack.Screen name="account" />
      </Stack>
    </OnboardingProvider>
  );
}

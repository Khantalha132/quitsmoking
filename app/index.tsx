import React from "react";
import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useOnboardingStatus } from "../src/hooks/useOnboardingStatus";
import { useAppTheme } from "../src/theme/ThemeProvider";

export default function Index() {
  const { completed } = useOnboardingStatus();
  const { colors } = useAppTheme();

  if (completed === null) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return <Redirect href={completed ? "/(tabs)/home" : "/(onboarding)/welcome"} />;
}

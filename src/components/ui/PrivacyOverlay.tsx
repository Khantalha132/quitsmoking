import React from "react";
import { StyleSheet, View } from "react-native";
import { Lock } from "lucide-react-native";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "./Text";

/**
 * Full-screen cover shown while the app is inactive/background so the OS
 * task switcher / app switcher snapshot does not reveal journal, cravings,
 * or other sensitive progress data.
 */
export function PrivacyOverlay({ visible }: { visible: boolean }) {
  const { colors, spacing } = useAppTheme();

  if (!visible) return null;

  return (
    <View
      style={[styles.root, { backgroundColor: colors.background }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={[
          styles.badge,
          { backgroundColor: colors.primaryMuted },
        ]}
      >
        <Lock color={colors.primary} size={36} />
      </View>
      <Text variant="h2" style={{ marginTop: spacing.lg, textAlign: "center" }}>
        Quit Smoking Coach
      </Text>
      <Text
        variant="body"
        color="secondary"
        style={{ marginTop: spacing.sm, textAlign: "center", paddingHorizontal: spacing.xl }}
      >
        Your progress is private
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});

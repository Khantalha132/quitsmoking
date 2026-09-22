import React, { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";

const PHASES = [
  { label: "Inhale", seconds: 4 },
  { label: "Hold", seconds: 4 },
  { label: "Exhale", seconds: 6 },
] as const;

/**
 * A gently pulsing circle guiding a 4-4-6 breathing pattern. Respects
 * reduced-motion by skipping the scale animation (still cycles the text).
 */
export function BreathingExercise({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const { colors, spacing } = useAppTheme();
  const scale = useSharedValue(1);
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let index = 0;

    function runPhase() {
      if (cancelled) return;
      const phase = PHASES[index % PHASES.length];
      setPhaseIndex(index % PHASES.length);

      if (!reducedMotion) {
        const targetScale = phase.label === "Exhale" ? 1 : phase.label === "Hold" ? scale.value : 1.4;
        scale.value = withTiming(targetScale, {
          duration: phase.seconds * 1000,
          easing: Easing.inOut(Easing.ease),
        });
      }

      setTimeout(() => {
        index += 1;
        runPhase();
      }, phase.seconds * 1000);
    }

    runPhase();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const phase = PHASES[phaseIndex];

  return (
    <View style={{ alignItems: "center", gap: spacing.lg }}>
      <View style={{ width: 180, height: 180, alignItems: "center", justifyContent: "center" }}>
        <Animated.View
          style={[
            {
              width: 140,
              height: 140,
              borderRadius: 70,
              backgroundColor: colors.primaryMuted,
              borderWidth: 2,
              borderColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            },
            animatedStyle,
          ]}
        >
          <Text variant="h3" color="primary">
            {phase.label}
          </Text>
        </Animated.View>
      </View>
      <Text variant="body" color="secondary">
        {phase.label} — {phase.seconds} seconds
      </Text>
    </View>
  );
}

import React from "react";
import { Pressable, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "./Text";

export const ONBOARDING_STEPS = [
  { key: "habits", label: "Habits" },
  { key: "why", label: "Why" },
  { key: "date", label: "Date" },
  { key: "account", label: "Account" },
] as const;

interface OnboardingHeaderProps {
  /** 0-based index into ONBOARDING_STEPS */
  stepIndex: number;
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

/**
 * Professional onboarding chrome: back control + breadcrumb trail + title.
 */
export function OnboardingHeader({
  stepIndex,
  title,
  subtitle,
  onBack,
}: OnboardingHeaderProps) {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View style={{ gap: spacing.lg }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 44,
        }}
      >
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingVertical: 8,
              paddingRight: 12,
            }}
          >
            <ChevronLeft size={22} color={colors.primary} />
            <Text variant="bodyMedium" color="primary">
              Back
            </Text>
          </Pressable>
        ) : (
          <View style={{ width: 72 }} />
        )}
        <Text variant="caption" color="tertiary">
          Step {stepIndex + 1} of {ONBOARDING_STEPS.length}
        </Text>
        <View style={{ width: 72 }} />
      </View>

      {/* Breadcrumb */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
        }}
      >
        {ONBOARDING_STEPS.map((step, i) => {
          const done = i < stepIndex;
          const current = i === stepIndex;
          return (
            <View key={step.key} style={{ flex: 1, alignItems: "center", gap: 6 }}>
              <View
                style={{
                  height: 4,
                  width: "100%",
                  borderRadius: radius.pill,
                  backgroundColor: done || current ? colors.primary : colors.border,
                  opacity: current ? 1 : done ? 0.7 : 1,
                }}
              />
              <Text
                variant="caption"
                style={{
                  color: current ? colors.primary : colors.textTertiary,
                  fontWeight: current ? "700" : "500",
                  fontSize: 11,
                }}
                numberOfLines={1}
              >
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="h1">{title}</Text>
        {subtitle ? (
          <Text variant="body" color="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

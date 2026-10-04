import React from "react";
import { Pressable, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import { useAppTheme } from "../../theme/ThemeProvider";
import { Text } from "./Text";
import { Button } from "./Button";
import { Screen } from "./Screen";

export const ONBOARDING_STEPS = [
  { key: "welcome", label: "Welcome", route: "/(onboarding)/welcome" },
  { key: "habits", label: "Habits", route: "/(onboarding)/smoking-info" },
  { key: "why", label: "Why", route: "/(onboarding)/motivation" },
  { key: "date", label: "Date", route: "/(onboarding)/quit-date" },
  { key: "account", label: "Account", route: "/(onboarding)/account" },
] as const;

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]["key"];

interface OnboardingChromeProps {
  stepKey: OnboardingStepKey;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  /** Hide next button (e.g. welcome has custom CTAs) */
  hideNext?: boolean;
  onBack?: () => void;
  /** Show back even on first content step */
  showBack?: boolean;
}

/**
 * Consistent onboarding shell: breadcrumb steps, title, content, sticky Back / Next.
 */
export function OnboardingChrome({
  stepKey,
  title,
  subtitle,
  children,
  onNext,
  nextLabel = "Next",
  nextDisabled = false,
  nextLoading = false,
  hideNext = false,
  onBack,
  showBack = true,
}: OnboardingChromeProps) {
  const { colors, spacing, radius } = useAppTheme();
  const index = ONBOARDING_STEPS.findIndex((s) => s.key === stepKey);
  const isFirst = index <= 0;

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace("/(onboarding)/welcome");
  };

  const footer = hideNext ? null : (
    <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
      {showBack && !isFirst ? (
        <View style={{ flex: 1 }}>
          <Button label="Back" variant="secondary" onPress={handleBack} />
        </View>
      ) : null}
      <View style={{ flex: showBack && !isFirst ? 1.4 : 1 }}>
        <Button
          label={nextLabel}
          onPress={() => onNext?.()}
          disabled={nextDisabled || !onNext}
          loading={nextLoading}
        />
      </View>
    </View>
  );

  return (
    <Screen edges={["top", "bottom"]} footer={footer ?? undefined}>
      <View style={{ gap: spacing.lg }}>
        {/* Breadcrumb */}
        <View style={{ gap: spacing.sm }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {showBack && !isFirst ? (
              <Pressable
                onPress={handleBack}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingVertical: 4,
                }}
              >
                <ChevronLeft size={20} color={colors.primary} />
                <Text variant="caption" color="primary">
                  Back
                </Text>
              </Pressable>
            ) : (
              <View style={{ width: 64 }} />
            )}
            <Text variant="caption" color="tertiary">
              Step {Math.max(1, index + 1)} of {ONBOARDING_STEPS.length}
            </Text>
            <View style={{ width: 64 }} />
          </View>

          <View
            style={{
              flexDirection: "row",
              gap: 6,
              alignItems: "center",
            }}
          >
            {ONBOARDING_STEPS.map((step, i) => {
              const active = i === index;
              const done = i < index;
              return (
                <View key={step.key} style={{ flex: 1, alignItems: "center", gap: 6 }}>
                  <View
                    style={{
                      height: 4,
                      width: "100%",
                      borderRadius: 2,
                      backgroundColor: done || active ? colors.primary : colors.border,
                      opacity: active ? 1 : done ? 0.7 : 1,
                    }}
                  />
                  <Text
                    variant="caption"
                    style={{
                      fontSize: 10,
                      color: active
                        ? colors.primary
                        : done
                          ? colors.textSecondary
                          : colors.textTertiary,
                      fontWeight: active ? "700" : "500",
                    }}
                    numberOfLines={1}
                  >
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">{title}</Text>
          {subtitle ? (
            <Text variant="body" color="secondary">
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View
          style={{
            gap: spacing.lg,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.lg,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          {children}
        </View>
      </View>
    </Screen>
  );
}

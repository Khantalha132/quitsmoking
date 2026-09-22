import React from "react";
import { Pressable, View } from "react-native";
import { Wind, GlassWater, Footprints, Shuffle, Candy, Phone } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useAppTheme } from "../../theme/ThemeProvider";
import { CRAVING_TECHNIQUES } from "../../constants/content";

const ICONS: Record<string, React.ComponentType<{ size: number; color: string }>> = {
  wind: Wind,
  "glass-water": GlassWater,
  footprints: Footprints,
  shuffle: Shuffle,
  candy: Candy,
  phone: Phone,
};

interface TechniqueGridProps {
  selected: string | null;
  onSelect: (key: string) => void;
}

export function TechniqueGrid({ selected, onSelect }: TechniqueGridProps) {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
      {CRAVING_TECHNIQUES.map((t) => {
        const Icon = ICONS[t.icon] ?? Wind;
        const isSelected = selected === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => onSelect(t.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={{
              width: "31%",
              aspectRatio: 1,
              borderRadius: radius.md,
              backgroundColor: isSelected ? colors.primaryMuted : colors.surfaceAlt,
              borderWidth: isSelected ? 2 : 0,
              borderColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: spacing.sm,
            }}
          >
            <Icon size={22} color={isSelected ? colors.primary : colors.textSecondary} />
            <Text variant="caption" style={{ textAlign: "center" }} numberOfLines={2}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

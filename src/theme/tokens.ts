/**
 * Design tokens shared across light/dark themes.
 * Palette adapted from the supplied fitness UI kit: dark ink surfaces,
 * electric lime primary actions, and lavender secondary accents.
 */

export const palette = {
  kitInk: "#0D0D14",
  kitSurface: "#171720",
  kitSurfaceRaised: "#22222E",
  kitLime: "#E4F34A",
  kitLavender: "#8B6CFF",

  emerald50: "#ECFDF5",
  emerald100: "#D1FAE5",
  emerald200: "#A7F3D0",
  emerald400: "#34D399",
  emerald500: "#10B981",
  emerald600: "#059669",
  emerald700: "#047857",
  emerald900: "#064E3B",

  teal600: "#0D9488",
  teal700: "#0F766E",

  coral400: "#FB7185",
  coral500: "#F43F5E",
  coral600: "#E11D48",

  amber400: "#FBBF24",
  amber500: "#F59E0B",

  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate300: "#CBD5E1",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#0F172A",
  slate950: "#020617",

  white: "#FFFFFF",
  black: "#000000",
};

export const lightColors = {
  background: "#F5F5F8",
  surface: palette.white,
  surfaceAlt: "#ECEBF2",
  border: "#E1DFEA",
  textPrimary: "#191721",
  textSecondary: "#666473",
  textTertiary: "#92909F",
  primary: "#7657E8",
  primaryMuted: "#EEE9FF",
  onPrimary: palette.white,
  accent: "#687018",
  danger: palette.coral500,
  dangerMuted: "#FFE4E6",
  warning: palette.amber500,
  success: palette.emerald500,
  cardShadow: "rgba(15, 23, 42, 0.08)",
};

export const darkColors = {
  background: palette.kitInk,
  surface: palette.kitSurface,
  surfaceAlt: palette.kitSurfaceRaised,
  border: "#343341",
  textPrimary: "#F7F6FA",
  textSecondary: "#B9B7C6",
  textTertiary: "#858394",
  primary: palette.kitLime,
  primaryMuted: "#292A1E",
  onPrimary: "#171720",
  accent: palette.kitLavender,
  danger: palette.coral400,
  dangerMuted: "rgba(251, 113, 133, 0.16)",
  warning: "#E4C45C",
  success: palette.kitLime,
  cardShadow: "rgba(0, 0, 0, 0.45)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
};

export const typography = {
  display: { fontSize: 34, fontWeight: "700" as const, letterSpacing: -0.5 },
  h1: { fontSize: 26, fontWeight: "700" as const, letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: "700" as const },
  h3: { fontSize: 17, fontWeight: "600" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  bodyMedium: { fontSize: 15, fontWeight: "500" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  statNumber: { fontSize: 30, fontWeight: "800" as const, letterSpacing: -0.5 },
};

export type ThemeColors = typeof lightColors;

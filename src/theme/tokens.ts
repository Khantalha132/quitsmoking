/**
 * Design tokens shared across light/dark themes.
 * Palette inspired by premium wellness apps (Calm, Apple Health, Headspace):
 * deep teal/emerald primary, warm neutral surfaces, soft coral for alerts.
 */

export const palette = {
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
  background: palette.slate50,
  surface: palette.white,
  surfaceAlt: palette.slate100,
  border: palette.slate200,
  textPrimary: palette.slate900,
  textSecondary: palette.slate500,
  textTertiary: palette.slate400,
  primary: palette.emerald600,
  primaryMuted: palette.emerald100,
  onPrimary: palette.white,
  accent: palette.teal600,
  danger: palette.coral500,
  dangerMuted: "#FFE4E6",
  warning: palette.amber500,
  success: palette.emerald500,
  cardShadow: "rgba(15, 23, 42, 0.08)",
};

export const darkColors = {
  background: palette.slate950,
  surface: palette.slate900,
  surfaceAlt: palette.slate800,
  border: palette.slate700,
  textPrimary: palette.slate50,
  textSecondary: palette.slate400,
  textTertiary: palette.slate500,
  primary: palette.emerald400,
  primaryMuted: "rgba(52, 211, 153, 0.16)",
  onPrimary: palette.slate950,
  accent: palette.teal600,
  danger: palette.coral400,
  dangerMuted: "rgba(251, 113, 133, 0.16)",
  warning: palette.amber400,
  success: palette.emerald400,
  cardShadow: "rgba(0, 0, 0, 0.4)",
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
  md: 14,
  lg: 20,
  xl: 28,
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

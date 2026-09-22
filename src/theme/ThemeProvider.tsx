import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { darkColors, lightColors, radius, spacing, typography, ThemeColors } from "./tokens";
import type { Theme } from "../types/models";
import { getSetting, setSetting } from "../services/database/settingsRepository";

interface ThemeContextValue {
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  mode: Theme;
  resolvedScheme: "light" | "dark";
  setMode: (mode: Theme) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme() ?? "light";
  const [mode, setModeState] = useState<Theme>("system");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await getSetting<Theme>("theme");
      if (saved) setModeState(saved);
      setLoaded(true);
    })();
  }, []);

  const resolvedScheme: "light" | "dark" =
    mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;

  const setMode = async (next: Theme) => {
    setModeState(next);
    await setSetting("theme", next);
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: resolvedScheme === "dark" ? darkColors : lightColors,
      spacing,
      radius,
      typography,
      mode,
      resolvedScheme,
      setMode,
    }),
    [resolvedScheme, mode]
  );

  // Avoid a flash of wrong theme before settings load, but never block render.
  if (!loaded) {
    return null;
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme must be used within ThemeProvider");
  return ctx;
}

import "../src/theme/global.css";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { AppState, type AppStateStatus, View } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider, useAppTheme } from "../src/theme/ThemeProvider";
import { getDb } from "../src/services/database/client";
import { ensureAchievementsSeeded } from "../src/services/database/achievementsRepository";
import { getOrCreateLocalUser, updateUser } from "../src/services/database/userRepository";
import { getPremiumState } from "../src/services/subscription/subscriptionService";
import {
  getAppLockGraceSeconds,
  isAppLockEnabled,
} from "../src/services/biometricAuthService";
import { AppLockScreen } from "../src/components/ui/AppLockScreen";
import { PrivacyOverlay } from "../src/components/ui/PrivacyOverlay";
import { ToastProvider } from "../src/components/ui/Toast";
import { initializeAds } from "../src/services/ads/adMobService";
import { getAccessToken } from "../src/services/auth/sessionService";

SplashScreen.preventAutoHideAsync().catch(() => {
  /* no-op: safe if already hidden */
});

function RootLayoutInner() {
  const { colors, resolvedScheme } = useAppTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={resolvedScheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(onboarding)" options={{ animation: "fade" }} />
        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
        <Stack.Screen
          name="craving/index"
          options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="log/cigarette"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="log/relapse"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="log/journal-entry"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="coach/index"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen name="settings/index" />
        <Stack.Screen
          name="auth-login"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="auth/phone"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="premium"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
      </Stack>
    </View>
  );
}

/**
 * Wraps the tree so a privacy cover is always available above content
 * when the OS snapshots the app for the task switcher.
 */
function AppShell({
  children,
  privacyVisible,
}: {
  children: React.ReactNode;
  privacyVisible: boolean;
}) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ToastProvider>
          <View style={{ flex: 1 }}>
            {children}
            <PrivacyOverlay visible={privacyVisible} />
          </View>
        </ToastProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  /** Hide UI in app switcher while inactive/background */
  const [privacyCover, setPrivacyCover] = useState(
    () => AppState.currentState !== "active"
  );
  const backgroundedAt = useRef<number | null>(null);
  const appState = useRef<AppStateStatus>(
    (AppState.currentState as AppStateStatus) ?? "inactive"
  );

  const bootstrap = useCallback(async () => {
    try {
      await getDb();
      const user = await getOrCreateLocalUser();
      const premium = await getPremiumState();
      if (premium.isPremium !== user.isPremium) {
        await updateUser(user.id, { isPremium: premium.isPremium });
      }
      await ensureAchievementsSeeded();
      // Ads are native-only; never let a missing AdMob module crash startup (Expo Go).
      await initializeAds().catch(() => false);
      await getAccessToken().catch(() => null);
      const lockEnabled = await isAppLockEnabled();
      setLocked(lockEnabled);
    } finally {
      setReady(true);
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (next: AppStateStatus) => {
      const prev = appState.current;
      appState.current = next;

      // Privacy cover: show on inactive (app switcher snapshot) and background.
      if (next === "inactive" || next === "background") {
        setPrivacyCover(true);
      } else if (next === "active") {
        setPrivacyCover(false);
      }

      // Grace timer starts only on real background — not Control Center / notification shade.
      if (next === "background" && prev !== "background") {
        backgroundedAt.current = Date.now();
      }

      // Re-lock after grace when returning from a real background session.
      if (next === "active" && (prev === "background" || prev === "inactive")) {
        try {
          const enabled = await isAppLockEnabled();
          if (!enabled) {
            backgroundedAt.current = null;
            return;
          }
          const leftAt = backgroundedAt.current;
          // Brief inactive only (e.g. Control Center) — do not treat as leave-app.
          if (leftAt == null) return;

          const grace = await getAppLockGraceSeconds();
          const elapsedSec = (Date.now() - leftAt) / 1000;
          backgroundedAt.current = null;
          if (elapsedSec >= grace) {
            setLocked(true);
          }
        } catch {
          /* ignore */
        }
      }
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;

  if (locked) {
    return (
      <AppShell privacyVisible={privacyCover}>
        <AppLockScreen onUnlocked={() => setLocked(false)} />
      </AppShell>
    );
  }

  return (
    <AppShell privacyVisible={privacyCover}>
      <RootLayoutInner />
    </AppShell>
  );
}

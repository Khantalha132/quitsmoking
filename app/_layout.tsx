import "../src/theme/global.css";
import React, { useEffect, useState, useCallback } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { ThemeProvider, useAppTheme } from "../src/theme/ThemeProvider";
import { getDb } from "../src/services/database/client";
import { ensureAchievementsSeeded } from "../src/services/database/achievementsRepository";
import { getOrCreateLocalUser, updateUser } from "../src/services/database/userRepository";
import { getPremiumState } from "../src/services/subscription/subscriptionService";
import { isAppLockEnabled } from "../src/services/biometricAuthService";
import { AppLockScreen } from "../src/components/ui/AppLockScreen";
import { ToastProvider } from "../src/components/ui/Toast";
import { initializeAds } from "../src/services/ads/adMobService";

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
        <Stack.Screen name="auth-login" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen
          name="premium"
          options={{ presentation: "modal", animation: "slide_from_bottom" }}
        />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);

  const bootstrap = useCallback(async () => {
    try {
      await getDb();
      const user = await getOrCreateLocalUser();
      const premium = await getPremiumState();
      if (premium.isPremium !== user.isPremium) {
        await updateUser(user.id, { isPremium: premium.isPremium });
      }
      await ensureAchievementsSeeded();
      await initializeAds();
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

  if (!ready) return null;

  if (locked) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <ToastProvider>
          <AppLockScreen onUnlocked={() => setLocked(false)} />
          </ToastProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ToastProvider>
        <RootLayoutInner />
        </ToastProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

import React from "react";
import { View } from "react-native";
import { Tabs } from "expo-router";
import { Home, TrendingUp, Flame, BookOpen, User } from "lucide-react-native";
import { useAppTheme } from "../../src/theme/ThemeProvider";

export default function TabsLayout() {
  const { colors } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.onPrimary,
        tabBarInactiveTintColor: colors.accent,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 18,
          height: 68,
          borderRadius: 24,
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          borderWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          marginHorizontal: 8,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
              <Home color={focused ? colors.onPrimary : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
              <TrendingUp color={focused ? colors.onPrimary : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="cravings"
        options={{
          title: "Cravings",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
              <Flame color={focused ? colors.onPrimary : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
              <BookOpen color={focused ? colors.onPrimary : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
              <User color={focused ? colors.onPrimary : color} size={size} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

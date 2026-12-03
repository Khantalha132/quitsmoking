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
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "#A8C5A9",
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: 18,
          height: 68,
          borderRadius: 24,
          backgroundColor: "#123B2E",
          borderTopWidth: 0,
          borderWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          marginHorizontal: 8,
          shadowColor: "#0B2C21",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.22,
          shadowRadius: 16,
          elevation: 12,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", color: "#DDEAE2" },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? "#F7F8F4" : "transparent", alignItems: "center", justifyContent: "center" }}>
              <Home color={focused ? "#174D3A" : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? "#F7F8F4" : "transparent", alignItems: "center", justifyContent: "center" }}>
              <TrendingUp color={focused ? "#174D3A" : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="cravings"
        options={{
          title: "Cravings",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? "#F7F8F4" : "transparent", alignItems: "center", justifyContent: "center" }}>
              <Flame color={focused ? "#174D3A" : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? "#F7F8F4" : "transparent", alignItems: "center", justifyContent: "center" }}>
              <BookOpen color={focused ? "#174D3A" : color} size={size} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ width: 64, height: 38, borderRadius: 19, backgroundColor: focused ? "#F7F8F4" : "transparent", alignItems: "center", justifyContent: "center" }}>
              <User color={focused ? "#174D3A" : color} size={size} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

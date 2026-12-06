import { Tabs } from "expo-router";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";

import {
  Home,
  ArrowLeftRight,
  ChartNoAxesColumn,
  Settings,
} from "lucide-react-native";

import colors from "../../../constants/colors";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.primaryLight,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarActiveBackgroundColor: "rgba(129, 140, 248, 0.18)",

        tabBarStyle: {
          position: "absolute",
          left: "12%",
          right: "12%",
          bottom: 20,
          height: 76,
          marginHorizontal: 20,
          borderRadius: 50,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(248, 250, 252, 0.12)",
          backgroundColor: "rgba(15, 23, 42, 0.72)",
          paddingTop: 6,
          paddingBottom: 6,
          overflow: "hidden",
          elevation: 12,
          shadowColor: colors.black,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.28,
          shadowRadius: 18,
        },

        tabBarBackground: () => (
          <BlurView
            tint="dark"
            intensity={65}
            blurReductionFactor={2}
            {...(Platform.OS === "android"
              ? { blurMethod: "dimezisBlurViewSdk31Plus" }
              : {})}
            style={StyleSheet.absoluteFill}
          />
        ),

        tabBarItemStyle: {
          width: 64,
          height: 64,
          marginHorizontal: 5,
          marginVertical: 0,
          borderRadius: 50,
          overflow: "hidden",
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginTop: 2,
        },

        tabBarIconStyle: {
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="transactions"
        options={{
          title: "Activity",
          tabBarIcon: ({ color, size }) => (
            <ArrowLeftRight color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="analytics"
        options={{
          title: "Analytics",
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesColumn color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

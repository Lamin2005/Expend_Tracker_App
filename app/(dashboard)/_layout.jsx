import "../../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";

import colors from "../../constants/colors";

export default function RootLayout() {
  return (
    <View className="flex-1 bg-dark">
      <StatusBar style="light" backgroundColor={colors.background} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
          animation: "fade",
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="transaction/add" />
      </Stack>
    </View>
  );
}

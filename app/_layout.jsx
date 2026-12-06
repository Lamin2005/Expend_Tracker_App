import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SQLiteProvider } from "expo-sqlite";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";

import colors from "../constants/colors";
import { initializeDatabase } from "../database/database";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
      <SQLiteProvider
        databaseName="expense_tracker.db"
        onInit={initializeDatabase}
      >
        <View className="flex-1 bg-dark">
          <StatusBar style="light" backgroundColor={colors.background} />

          <BottomSheetModalProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: {
                  backgroundColor: colors.background,
                },
                animation: "fade",
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="(dashboard)" />
            </Stack>
          </BottomSheetModalProvider>
        </View>
      </SQLiteProvider>
    </GestureHandlerRootView>
  );
}

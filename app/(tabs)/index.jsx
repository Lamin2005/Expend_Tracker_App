import { Text, View } from "react-native";

const index = () => {
  return (
    <View className="flex-1 bg-dark items-center justify-center px-6">
      <View className="w-full rounded-3xl bg-surface p-6">
        <Text className="text-2xl font-bold text-white">Expense Tracker</Text>

        <Text className="mt-3 text-muted">NativeWind is working!</Text>

        <View className="mt-6 rounded-2xl bg-primary p-4">
          <Text className="text-center font-bold text-white">
            Let's Get Started
          </Text>
        </View>
      </View>
    </View>
  );
};

export default index;


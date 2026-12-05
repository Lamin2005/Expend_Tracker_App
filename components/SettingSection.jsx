import { View, Text } from "react-native";

export const SettingSection = ({ title, children }) => (
  <View className="mx-5 mt-7">
    <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">
      {title}
    </Text>

    <View className="bg-[#1E293B] rounded-2xl px-4 border border-slate-700/40">
      {children}
    </View>
  </View>
);

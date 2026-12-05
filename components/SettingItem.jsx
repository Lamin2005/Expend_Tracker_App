import { View, Text, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";

export const SettingItem = ({
  icon: Icon,
  title,
  subtitle,
  color = "#818CF8",
  right,
  onPress,
}) => {
  return (
    <Pressable onPress={onPress} className="flex-row items-center py-4">
      <View
        style={{ backgroundColor: `${color}20` }}
        className="w-11 h-11 rounded-2xl items-center justify-center"
      >
        <Icon color={color} size={21} />
      </View>

      <View className="flex-1 ml-3">
        <Text className="text-white font-semibold text-sm">{title}</Text>

        {subtitle && (
          <Text className="text-slate-400 text-xs mt-1">{subtitle}</Text>
        )}
      </View>

      {right || <ChevronRight color="#64748B" size={19} />}
    </Pressable>
  );
};

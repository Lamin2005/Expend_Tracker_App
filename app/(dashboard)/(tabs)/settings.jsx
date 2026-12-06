import { useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  Alert,
} from "react-native";

import {
  User,
  Wallet,
  Palette,
  Bell,
  ShieldCheck,
  Download,
  Trash2,
  ChevronRight,
  Moon,
  Globe,
  CircleHelp,
  Info,
  Smartphone,
} from "lucide-react-native";
import { SettingSection } from "../../../components/SettingSection";
import { SettingItem } from "../../../components/SettingItem";

const currencies = ["USD", "MMK", "THB"];

// Main Screen
export default function SettingsScreen() {
  const [currency, setCurrency] = useState("USD");
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);

  return (
    <View className="flex-1 bg-[#0F172A]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Header */}
        <View className="px-5 pt-16">
          <Text className="text-2xl font-bold text-white">Settings</Text>

          <Text className="text-slate-400 text-sm mt-2">
            Manage your app preferences
          </Text>
        </View>

        {/* Profile */}
        <Pressable className="mx-5 mt-7 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/50 flex-row items-center">
          <View className="w-14 h-14 rounded-full bg-indigo-500/20 items-center justify-center">
            <User color="#A5B4FC" size={27} />
          </View>

          <View className="flex-1 ml-4">
            <Text className="text-white text-lg font-bold">My Profile</Text>

            <Text className="text-slate-400 text-xs mt-1">
              Personal account settings
            </Text>
          </View>

          <ChevronRight color="#64748B" size={20} />
        </Pressable>

        {/* General */}
        <SettingSection title="General">
          <SettingItem
            icon={Wallet}
            title="Currency"
            subtitle={`Current currency: ${currency}`}
            onPress={() =>
              Alert.alert(
                "Select Currency",
                "Choose your preferred currency",
                currencies.map((item) => ({
                  text: item,
                  onPress: () => setCurrency(item),
                })),
              )
            }
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Globe}
            title="Language"
            subtitle="English"
            onPress={() => Alert.alert("Language", "Coming soon.")}
          />
        </SettingSection>

        {/* Appearance */}
        <SettingSection title="Appearance">
          <SettingItem
            icon={Moon}
            title="Dark Mode"
            subtitle="Use dark appearance"
            right={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{
                  false: "#475569",
                  true: "#6366F1",
                }}
                thumbColor="#FFFFFF"
              />
            }
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Palette}
            title="Theme Color"
            subtitle="Indigo"
            onPress={() => Alert.alert("Theme", "Coming soon.")}
          />
        </SettingSection>

        {/* Notifications */}
        <SettingSection title="Notifications">
          <SettingItem
            icon={Bell}
            title="Push Notifications"
            subtitle="Receive transaction reminders"
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{
                  false: "#475569",
                  true: "#6366F1",
                }}
                thumbColor="#FFFFFF"
              />
            }
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={ShieldCheck}
            title="Budget Alerts"
            subtitle="Get notified when budget is exceeded"
            right={
              <Switch
                value={budgetAlerts}
                onValueChange={setBudgetAlerts}
                trackColor={{
                  false: "#475569",
                  true: "#6366F1",
                }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </SettingSection>

        {/* Data Management */}
        <SettingSection title="Data Management">
          <SettingItem
            icon={Download}
            title="Export Data"
            subtitle="Export transaction history"
            onPress={() => Alert.alert("Export", "Coming soon.")}
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Smartphone}
            title="Storage"
            subtitle="Manage local data"
            onPress={() => Alert.alert("Storage", "Coming soon.")}
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Trash2}
            title="Clear All Data"
            subtitle="Delete locally stored transactions"
            color="#EF4444"
            onPress={() =>
              Alert.alert(
                "Clear All Data",
                "SQLite integration is required first.",
              )
            }
          />
        </SettingSection>

        {/* Support */}
        <SettingSection title="Support">
          <SettingItem
            icon={CircleHelp}
            title="Help & Support"
            subtitle="Get help using the app"
            onPress={() => Alert.alert("Help", "Coming soon.")}
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Info}
            title="About App"
            subtitle="Version 1.0.0"
            onPress={() =>
              Alert.alert("About", "Expense Tracker\nVersion 1.0.0")
            }
          />
        </SettingSection>

        {/* Footer */}
        <View className="items-center mt-9 mb-5">
          <Text className="text-slate-500 text-xs">Expense Tracker v1.0.0</Text>

          <Text className="text-slate-600 text-xs mt-2">
            Made for better financial management
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

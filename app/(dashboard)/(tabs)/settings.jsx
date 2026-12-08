import { useCallback, useState } from "react";

import {
  View,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  Alert,
  Share,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import {
  Wallet,
  Palette,
  Bell,
  ShieldCheck,
  Download,
  Trash2,
  Moon,
  Globe,
  CircleHelp,
  Info,
  Smartphone,
} from "lucide-react-native";
import { SettingSection } from "../../../components/SettingSection";
import { SettingItem } from "../../../components/SettingItem";
import {
  clearAllTransactions,
  getAppSettings,
  getTransactionSummary,
  getTransactionsForExport,
  saveAppSetting,
} from "../../../services/settingsService";

const currencies = ["USD", "MMK", "THB"];
const csvValue = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [currency, setCurrency] = useState("USD");
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [summary, setSummary] = useState({
    transactionCount: 0,
    totalIncome: 0,
    totalExpenses: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadSettings = useCallback(async (isActive = () => true) => {
    if (isActive()) {
      setIsLoading(true);
      setLoadError("");
    }

    try {
      const [savedSettings, transactionSummary] = await Promise.all([
        getAppSettings(db),
        getTransactionSummary(db),
      ]);

      if (!isActive()) {
        return;
      }

      const values = Object.fromEntries(
        savedSettings.map(({ key, value }) => [key, value]),
      );
      setCurrency(currencies.includes(values.currency) ? values.currency : "USD");
      setNotifications(values.notifications !== "false");
      setDarkMode(values.darkMode !== "false");
      setBudgetAlerts(values.budgetAlerts !== "false");
      setSummary({
        transactionCount: Number(transactionSummary.transactionCount),
        totalIncome: Number(transactionSummary.totalIncome),
        totalExpenses: Number(transactionSummary.totalExpenses),
      });
    } catch (error) {
      if (isActive()) {
        setLoadError(
          error instanceof Error ? error.message : "Please try again.",
        );
      }
    } finally {
      if (isActive()) {
        setIsLoading(false);
      }
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      loadSettings(() => isActive);

      return () => {
        isActive = false;
      };
    }, [loadSettings]),
  );

  const savePreference = async (key, value, setValue) => {
    setIsSaving(true);
    try {
      await saveAppSetting(db, key, value);
      setValue(value);
    } catch (error) {
      Alert.alert(
        "Could not save setting",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (amount) =>
    `${currency} ${Number(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleExport = async () => {
    try {
      const transactions = await getTransactionsForExport(db);
      if (transactions.length === 0) {
        Alert.alert("Nothing to export", "No transactions are stored yet.");
        return;
      }

      const columns = [
        "id",
        "type",
        "amount",
        "title",
        "category",
        "date",
        "note",
      ];
      const csv = [
        columns.map(csvValue).join(","),
        ...transactions.map((transaction) =>
          columns.map((column) => csvValue(transaction[column])).join(","),
        ),
      ].join("\n");

      await Share.share(
        { title: "Expense Tracker transactions.csv", message: csv },
        { dialogTitle: "Export transactions" },
      );
    } catch (error) {
      Alert.alert(
        "Could not export transactions",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear all transactions?",
      `This permanently deletes ${summary.transactionCount} locally stored transactions.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await clearAllTransactions(db);
              const nextSummary = await getTransactionSummary(db);
              setSummary({
                transactionCount: Number(nextSummary.transactionCount),
                totalIncome: Number(nextSummary.totalIncome),
                totalExpenses: Number(nextSummary.totalExpenses),
              });
              Alert.alert("Data cleared", "All transactions were deleted.");
            } catch (error) {
              Alert.alert(
                "Could not clear data",
                error instanceof Error ? error.message : "Please try again.",
              );
            }
          },
        },
      ],
    );
  };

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

        {loadError ? (
          <View className="mx-5 mt-4 p-4 bg-[#1E293B] rounded-2xl">
            <Text className="text-white font-semibold">
              Could not load saved settings
            </Text>
            <Text className="text-slate-400 text-sm mt-2">{loadError}</Text>
            <Pressable
              onPress={() => loadSettings()}
              className="mt-3 self-start rounded-xl bg-indigo-500 px-4 py-2"
            >
              <Text className="text-white text-sm font-semibold">Try again</Text>
            </Pressable>
          </View>
        ) : null}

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
                  onPress: () => {
                    void savePreference("currency", item, setCurrency);
                  },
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
                disabled={isLoading || isSaving}
                onValueChange={(value) => {
                  void savePreference("darkMode", value, setDarkMode);
                }}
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
                disabled={isLoading || isSaving}
                onValueChange={(value) => {
                  void savePreference(
                    "notifications",
                    value,
                    setNotifications,
                  );
                }}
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
                disabled={isLoading || isSaving}
                onValueChange={(value) => {
                  void savePreference(
                    "budgetAlerts",
                    value,
                    setBudgetAlerts,
                  );
                }}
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
            subtitle="Share transaction history as CSV"
            onPress={() => {
              void handleExport();
            }}
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Smartphone}
            title="Storage"
            subtitle={
              isLoading
                ? "Loading local data..."
                : `${summary.transactionCount} transactions stored locally`
            }
            onPress={() =>
              Alert.alert(
                "Local transaction data",
                `Transactions: ${summary.transactionCount}\nIncome: ${formatCurrency(
                  summary.totalIncome,
                )}\nExpenses: ${formatCurrency(summary.totalExpenses)}`,
              )
            }
          />

          <View className="h-px bg-slate-700/60" />

          <SettingItem
            icon={Trash2}
            title="Clear All Data"
            subtitle="Delete locally stored transactions"
            color="#EF4444"
            onPress={handleClearData}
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

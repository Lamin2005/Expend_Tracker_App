import { useCallback, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, StatusBar } from "react-native";

import {
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  Coffee,
  ShoppingBag,
  Car,
  ChevronRight,
} from "lucide-react-native";

import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { getTransactions } from "../../../services/transactionService";

const categoryStyles = {
  "Food & Drinks": { icon: Coffee, color: "#F59E0B" },
  Shopping: { icon: ShoppingBag, color: "#818CF8" },
  Transportation: { icon: Car, color: "#38BDF8" },
  Salary: { icon: Wallet, color: "#22C55E" },
  Freelance: { icon: Wallet, color: "#22C55E" },
  Investment: { icon: Wallet, color: "#22C55E" },
  Gift: { icon: Wallet, color: "#22C55E" },
};

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      setIsLoading(true);
      setLoadError("");

      getTransactions(db)
        .then((rows) => {
          if (isActive) {
            setTransactions(rows);
          }
        })
        .catch((error) => {
          if (isActive) {
            setLoadError(
              error instanceof Error ? error.message : "Please try again.",
            );
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [db, refreshKey]),
  );

  const { totalIncome, totalExpense } = useMemo(() => {
    return transactions.reduce(
      (totals, transaction) => {
        const type = transaction.type.toLowerCase();
        if (type === "income") {
          totals.totalIncome += transaction.amount;
        } else if (type === "expense") {
          totals.totalExpense += transaction.amount;
        }
        return totals;
      },
      { totalIncome: 0, totalExpense: 0 },
    );
  }, [transactions]);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 4),
    [transactions],
  );

  const totalBalance = totalIncome - totalExpense;

  const formatAmount = (amount) =>
    `${amount < 0 ? "-$" : "$"}${Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <View className="flex-1 bg-[#0F172A]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View className="px-5 pt-16">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm text-slate-400">Welcome back,</Text>
              <Text className="text-2xl font-bold text-white mt-1">
                My Wallet
              </Text>
            </View>

            <Pressable className="w-11 h-11 rounded-full bg-slate-800 items-center justify-center border border-slate-700">
              <Bell color="#F8FAFC" size={21} />
              <View className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-400" />
            </Pressable>
          </View>
        </View>

        <View className="mx-5 mt-7 p-6 rounded-3xl bg-[#312E81] border border-indigo-400/20">
          <View className="flex-row items-center justify-between">
            <Text className="text-indigo-200 text-sm font-medium">
              Total Balance
            </Text>

            <Wallet color="#C7D2FE" size={22} />
          </View>

          <Text className="text-white text-4xl font-bold mt-4">
            {isLoading ? "Loading..." : loadError ? "--" : formatAmount(totalBalance)}
          </Text>

          <View className="flex-row items-center mt-3">
            <Text className="text-indigo-200 text-xs ml-2">
              Balance from your recorded transactions
            </Text>
          </View>

          <View className="flex-row justify-between mt-8">
            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-full bg-white/10 items-center justify-center">
                <ArrowDownLeft color="#4ADE80" size={19} />
              </View>

              <View className="ml-3">
                <Text className="text-indigo-200 text-xs">Income</Text>
                <Text className="text-white font-bold mt-1">
                  {isLoading ? "..." : loadError ? "--" : formatAmount(totalIncome)}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-full bg-white/10 items-center justify-center">
                <ArrowUpRight color="#FCA5A5" size={19} />
              </View>

              <View className="ml-3">
                <Text className="text-indigo-200 text-xs">Expense</Text>
                <Text className="text-white font-bold mt-1">
                  {isLoading ? "..." : loadError ? "--" : formatAmount(totalExpense)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="flex-row mx-5 mt-6 gap-3">
          <Pressable
            onPress={() => router.push("/transaction/add")}
            className="flex-1 bg-indigo-500 rounded-2xl py-4 flex-row items-center justify-center"
          >
            <Plus color="white" size={20} />
            <Text className="text-white font-bold ml-2">Add Transaction</Text>
          </Pressable>
        </View>

        <View className="px-5 mt-8">
          <Text className="text-white text-lg font-bold">Overview</Text>

          <View className="flex-row gap-3 mt-4">
            <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl border border-slate-700/50">
              <View className="w-9 h-9 rounded-xl bg-green-500/10 items-center justify-center">
                <ArrowDownLeft color="#22C55E" size={20} />
              </View>

              <Text className="text-slate-400 text-xs mt-4">Total Income</Text>

              <Text className="text-white text-xl font-bold mt-1">
                {isLoading ? "..." : loadError ? "--" : formatAmount(totalIncome)}
              </Text>
            </View>

            <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl border border-slate-700/50">
              <View className="w-9 h-9 rounded-xl bg-red-500/10 items-center justify-center">
                <ArrowUpRight color="#EF4444" size={20} />
              </View>

              <Text className="text-slate-400 text-xs mt-4">Total Expense</Text>

              <Text className="text-white text-xl font-bold mt-1">
                {isLoading ? "..." : loadError ? "--" : formatAmount(totalExpense)}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-5 mt-8">
          <View className="flex-row items-center justify-between">
            <Text className="text-white text-lg font-bold">
              Recent Transactions
            </Text>

            <Pressable
              onPress={() => router.push("/transactions")}
              className="flex-row items-center"
            >
              <Text className="text-indigo-400 text-sm font-semibold">
                See All
              </Text>
              <ChevronRight color="#818CF8" size={17} />
            </Pressable>
          </View>

          <View className="mt-4 gap-3">
            {isLoading ? (
              <Text className="text-slate-400 text-sm">
                Loading transactions...
              </Text>
            ) : loadError ? (
              <View className="bg-[#1E293B] p-4 rounded-2xl">
                <Text className="text-slate-300 text-sm">{loadError}</Text>
                <Pressable
                  onPress={() => setRefreshKey((key) => key + 1)}
                  className="mt-3 self-start rounded-xl bg-indigo-500 px-4 py-2"
                >
                  <Text className="text-white text-sm font-semibold">
                    Try again
                  </Text>
                </Pressable>
              </View>
            ) : recentTransactions.length === 0 ? (
              <Text className="text-slate-400 text-sm">
                No transactions yet. Add one to see it here.
              </Text>
            ) : (
              recentTransactions.map((item) => {
                const style = categoryStyles[item.category] || {
                  icon: Wallet,
                  color: "#94A3B8",
                };
                const Icon = style.icon;
                const isIncome = item.type.toLowerCase() === "income";

                return (
                  <View
                    key={item.id}
                    className="flex-row items-center bg-[#1E293B] p-4 rounded-2xl border border-slate-700/40"
                  >
                    <View
                      style={{ backgroundColor: `${style.color}20` }}
                      className="w-12 h-12 rounded-2xl items-center justify-center"
                    >
                      <Icon color={style.color} size={22} />
                    </View>

                    <View className="flex-1 ml-3">
                      <Text className="text-white font-semibold">
                        {item.title}
                      </Text>

                      <Text className="text-slate-400 text-xs mt-1">
                        {item.date}
                      </Text>
                    </View>

                    <Text
                      className={`font-bold ${
                        isIncome ? "text-green-400" : "text-white"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatAmount(item.amount)}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

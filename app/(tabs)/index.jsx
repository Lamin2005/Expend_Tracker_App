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

import { router } from "expo-router";

const transactions = [
  {
    id: "1",
    title: "Shopping",
    category: "Shopping",
    date: "Today, 10:45 AM",
    amount: "-$120.00",
    icon: ShoppingBag,
    color: "#818CF8",
    type: "expense",
  },
  {
    id: "2",
    title: "Salary",
    category: "Income",
    date: "Today, 09:20 AM",
    amount: "+$2,500.00",
    icon: Wallet,
    color: "#22C55E",
    type: "income",
  },
  {
    id: "3",
    title: "Coffee",
    category: "Food & Drinks",
    date: "Yesterday",
    amount: "-$8.50",
    icon: Coffee,
    color: "#F59E0B",
    type: "expense",
  },
  {
    id: "4",
    title: "Transportation",
    category: "Travel",
    date: "Yesterday",
    amount: "-$25.00",
    icon: Car,
    color: "#38BDF8",
    type: "expense",
  },
];

export default function HomeScreen() {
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

          <Text className="text-white text-4xl font-bold mt-4">$12,450.00</Text>

          <View className="flex-row items-center mt-3">
            <View className="bg-green-400/20 rounded-full px-2 py-1 flex-row items-center">
              <ArrowUpRight color="#4ADE80" size={14} />
              <Text className="text-green-300 text-xs font-bold ml-1">
                12.8%
              </Text>
            </View>

            <Text className="text-indigo-200 text-xs ml-2">
              Compared to last month
            </Text>
          </View>

          <View className="flex-row justify-between mt-8">
            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-full bg-white/10 items-center justify-center">
                <ArrowDownLeft color="#4ADE80" size={19} />
              </View>

              <View className="ml-3">
                <Text className="text-indigo-200 text-xs">Income</Text>
                <Text className="text-white font-bold mt-1">$5,200.00</Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-9 h-9 rounded-full bg-white/10 items-center justify-center">
                <ArrowUpRight color="#FCA5A5" size={19} />
              </View>

              <View className="ml-3">
                <Text className="text-indigo-200 text-xs">Expense</Text>
                <Text className="text-white font-bold mt-1">$2,750.00</Text>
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

              <Text className="text-white text-xl font-bold mt-1">$5,200</Text>
            </View>

            <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl border border-slate-700/50">
              <View className="w-9 h-9 rounded-xl bg-red-500/10 items-center justify-center">
                <ArrowUpRight color="#EF4444" size={20} />
              </View>

              <Text className="text-slate-400 text-xs mt-4">Total Expense</Text>

              <Text className="text-white text-xl font-bold mt-1">$2,750</Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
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
            {transactions.map((item) => {
              const Icon = item.icon;

              return (
                <View
                  key={item.id}
                  className="flex-row items-center bg-[#1E293B] p-4 rounded-2xl border border-slate-700/40"
                >
                  <View
                    style={{ backgroundColor: `${item.color}20` }}
                    className="w-12 h-12 rounded-2xl items-center justify-center"
                  >
                    <Icon color={item.color} size={22} />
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
                      item.type === "income" ? "text-green-400" : "text-white"
                    }`}
                  >
                    {item.amount}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

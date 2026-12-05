import { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StatusBar,
} from "react-native";

import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  ArrowDownLeft,
  ShoppingBag,
  Coffee,
  Car,
  Wallet,
  Utensils,
  Briefcase,
  Home,
  X,
} from "lucide-react-native";

const transactions = [
  {
    id: "1",
    title: "Shopping",
    category: "Shopping",
    date: "Today, 10:45 AM",
    amount: 120,
    type: "expense",
    icon: ShoppingBag,
    color: "#818CF8",
  },
  {
    id: "2",
    title: "Salary",
    category: "Income",
    date: "Today, 09:20 AM",
    amount: 2500,
    type: "income",
    icon: Wallet,
    color: "#22C55E",
  },
  {
    id: "3",
    title: "Coffee",
    category: "Food & Drinks",
    date: "Yesterday, 04:30 PM",
    amount: 8.5,
    type: "expense",
    icon: Coffee,
    color: "#F59E0B",
  },
  {
    id: "4",
    title: "Transportation",
    category: "Travel",
    date: "Yesterday, 11:20 AM",
    amount: 25,
    type: "expense",
    icon: Car,
    color: "#38BDF8",
  },
  {
    id: "5",
    title: "Freelance Project",
    category: "Income",
    date: "Dec 03, 02:15 PM",
    amount: 800,
    type: "income",
    icon: Briefcase,
    color: "#22C55E",
  },
  {
    id: "6",
    title: "Restaurant",
    category: "Food & Drinks",
    date: "Dec 03, 12:30 PM",
    amount: 45,
    type: "expense",
    icon: Utensils,
    color: "#F97316",
  },
  {
    id: "7",
    title: "Rent",
    category: "Housing",
    date: "Dec 02, 09:00 AM",
    amount: 650,
    type: "expense",
    icon: Home,
    color: "#C084FC",
  },
];

const filters = ["All", "Income", "Expense"];

export default function TransactionsScreen() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesFilter =
        activeFilter === "All" || item.type === activeFilter.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const formatAmount = (amount) =>
    `$${amount.toLocaleString("en-US", {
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
          <Text className="text-2xl font-bold text-white">Transactions</Text>

          <Text className="text-slate-400 text-sm mt-2">
            Manage your income and expenses
          </Text>
        </View>

        <View className="flex-row mx-5 mt-7 gap-3">
          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl border border-slate-700/50">
            <View className="flex-row items-center">
              <ArrowDownLeft color="#22C55E" size={18} />
              <Text className="text-slate-400 text-xs ml-2">Income</Text>
            </View>

            <Text className="text-white text-xl font-bold mt-3">
              {formatAmount(totalIncome)}
            </Text>
          </View>

          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl border border-slate-700/50">
            <View className="flex-row items-center">
              <ArrowUpRight color="#EF4444" size={18} />
              <Text className="text-slate-400 text-xs ml-2">Expense</Text>
            </View>

            <Text className="text-white text-xl font-bold mt-3">
              {formatAmount(totalExpense)}
            </Text>
          </View>
        </View>

        <View className="mx-5 mt-7 flex-row items-center bg-[#1E293B] border border-slate-700/60 rounded-2xl px-4 h-14">
          <Search color="#94A3B8" size={20} />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions..."
            placeholderTextColor="#64748B"
            className="flex-1 text-white ml-3 text-sm"
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <X color="#94A3B8" size={19} />
            </Pressable>
          )}

          <View className="w-px h-6 bg-slate-700 mx-3" />

          <SlidersHorizontal color="#818CF8" size={20} />
        </View>

        <View className="flex-row mx-5 mt-6 gap-3">
          {filters.map((filter) => {
            const active = activeFilter === filter;

            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                className={`px-6 py-3 rounded-xl ${
                  active
                    ? "bg-indigo-500"
                    : "bg-[#1E293B] border border-slate-700/50"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    active ? "text-white" : "text-slate-400"
                  }`}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="px-5 mt-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-white text-lg font-bold">
              {activeFilter} Transactions
            </Text>

            <Text className="text-slate-400 text-xs">
              {filteredTransactions.length} records
            </Text>
          </View>

          {filteredTransactions.length > 0 ? (
            <View className="gap-3">
              {filteredTransactions.map((item) => {
                const Icon = item.icon;
                const isIncome = item.type === "income";

                return (
                  <Pressable
                    key={item.id}
                    className="flex-row items-center bg-[#1E293B] p-4 rounded-2xl border border-slate-700/40"
                  >
                    <View
                      style={{
                        backgroundColor: `${item.color}20`,
                      }}
                      className="w-12 h-12 rounded-2xl items-center justify-center"
                    >
                      <Icon color={item.color} size={22} />
                    </View>

                    <View className="flex-1 ml-3">
                      <Text className="text-white font-semibold">
                        {item.title}
                      </Text>

                      <Text className="text-slate-400 text-xs mt-1">
                        {item.category} · {item.date}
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
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <View className="items-center justify-center py-16 bg-[#1E293B] rounded-2xl">
              <Search color="#64748B" size={35} />

              <Text className="text-white font-semibold mt-4">
                No transactions found
              </Text>

              <Text className="text-slate-400 text-sm mt-2">
                Try another search or filter
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

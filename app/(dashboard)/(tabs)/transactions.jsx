import { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Alert,
  FlatList,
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
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import {
  deleteTransaction,
  getTransactions,
} from "../../../services/transactionService";
import TransactionDetailDrawer from "../../../components/TransactionDetailDrawer";

const categoryStyles = {
  "Food & Drinks": { icon: Coffee, color: "#F59E0B" },
  Shopping: { icon: ShoppingBag, color: "#818CF8" },
  Transportation: { icon: Car, color: "#38BDF8" },
  Housing: { icon: Home, color: "#C084FC" },
  Salary: { icon: Wallet, color: "#22C55E" },
  Freelance: { icon: Briefcase, color: "#22C55E" },
  Investment: { icon: Briefcase, color: "#22C55E" },
  Gift: { icon: Wallet, color: "#22C55E" },
  Bills: { icon: Wallet, color: "#F97316" },
  Other: { icon: Utensils, color: "#94A3B8" },
};

const filters = ["All", "Income", "Expense"];

export default function TransactionsScreen() {
  const db = useSQLiteContext();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const normalizedSearch = search.toLowerCase();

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

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesFilter =
        activeFilter === "All" || item.type === activeFilter.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, normalizedSearch, transactions]);

  const { totalIncome, totalExpense } = useMemo(
    () =>
      transactions.reduce(
        (totals, item) => {
          const type = item.type.toLowerCase();
          if (type === "income") {
            totals.totalIncome += item.amount;
          } else if (type === "expense") {
            totals.totalExpense += item.amount;
          }
          return totals;
        },
        { totalIncome: 0, totalExpense: 0 },
      ),
    [transactions],
  );

  const formatAmount = (amount) =>
    `$${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleEdit = (transaction) => {
    router.push({
      pathname: "/transaction/add",
      params: { transactionId: String(transaction.id) },
    });
  };

  const handleDelete = (transaction) => {
    Alert.alert(
      "Delete transaction?",
      "This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTransaction(db, transaction.id);
              setTransactions((current) =>
                current.filter((item) => item.id !== transaction.id),
              );
              setSelectedTransaction(null);
            } catch (error) {
              Alert.alert(
                "Could not delete transaction",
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

      <FlatList
        data={isLoading || loadError ? [] : filteredTransactions}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
        ItemSeparatorComponent={() => <View className="h-3" />}
        ListHeaderComponent={
          <>
            <View className="px-5 pt-16">
              <Text className="text-2xl font-bold text-white">
                Transactions
              </Text>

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
            </View>
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="mx-5 items-center justify-center py-16 bg-[#1E293B] rounded-2xl">
              <Text className="text-slate-400 text-sm">
                Loading transactions...
              </Text>
            </View>
          ) : loadError ? (
            <View className="mx-5 items-center justify-center py-10 px-5 bg-[#1E293B] rounded-2xl">
              <Text className="text-white font-semibold">
                Could not load transactions
              </Text>
              <Text className="text-slate-400 text-sm mt-2 text-center">
                {loadError}
              </Text>
              <Pressable
                onPress={() => setRefreshKey((key) => key + 1)}
                className="mt-4 px-5 py-3 rounded-xl bg-indigo-500"
              >
                <Text className="text-white text-sm font-semibold">
                  Try again
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="mx-5 items-center justify-center py-16 bg-[#1E293B] rounded-2xl">
              <Search color="#64748B" size={35} />

              <Text className="text-white font-semibold mt-4">
                No transactions found
              </Text>

              <Text className="text-slate-400 text-sm mt-2">
                Try another search or filter
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const style = categoryStyles[item.category] || {
            icon: Wallet,
            color: "#94A3B8",
          };
          const Icon = style.icon;
          const isIncome = item.type.toLowerCase() === "income";

          return (
            <Pressable
              className="mx-5 flex-row items-center bg-[#1E293B] p-4 rounded-2xl border border-slate-700/40"
              onPress={() => setSelectedTransaction(item)}
            >
              <View
                style={{
                  backgroundColor: `${style.color}20`,
                }}
                className="w-12 h-12 rounded-2xl items-center justify-center"
              >
                <Icon color={style.color} size={22} />
              </View>

              <View className="flex-1 ml-3">
                <Text className="text-white font-semibold">{item.title}</Text>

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
        }}
      />

      {selectedTransaction && (
        <View className="absolute inset-0">
          <TransactionDetailDrawer
            transaction={selectedTransaction}
            onClose={() => setSelectedTransaction(null)}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </View>
      )}
    </View>
  );
}

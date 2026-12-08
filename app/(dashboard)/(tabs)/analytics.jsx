import { useCallback, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, StatusBar } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { PieChart } from "react-native-gifted-charts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Utensils,
  Car,
  Home,
  Wallet,
} from "lucide-react-native";
import { getTransactions } from "../../../services/transactionService";

const categoryStyles = {
  Shopping: { color: "#818CF8", icon: ShoppingBag },
  "Food & Drinks": { color: "#F59E0B", icon: Utensils },
  Transportation: { color: "#38BDF8", icon: Car },
  Housing: { color: "#C084FC", icon: Home },
};

const categoryColors = [
  "#818CF8",
  "#F59E0B",
  "#38BDF8",
  "#C084FC",
  "#22C55E",
  "#F97316",
  "#EC4899",
  "#14B8A6",
];

const createValidDate = (year, month, day) => {
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
};

const parseTransactionDate = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const dateValue = value.trim();
  let match = dateValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/);
  if (match) {
    return createValidDate(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  match = dateValue.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (match) {
    const monthIndex = [
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ].indexOf(match[1].slice(0, 3).toLowerCase());
    if (monthIndex !== -1) {
      return createValidDate(
        Number(match[3]),
        monthIndex + 1,
        Number(match[2]),
      );
    }
  }

  match = dateValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    return createValidDate(Number(match[3]), Number(match[1]), Number(match[2]));
  }

  return null;
};

const addDays = (date, days) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const isInRange = (date, range) =>
  date && date >= range.start && date < range.end;

const isSameDay = (first, second) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const getDayRange = (date) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return { start, end: addDays(start, 1) };
};

const createCalendarWeeks = (month) => {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const dates = Array.from({ length: cellCount }, (_, index) => {
    const day = index - mondayOffset + 1;
    return day > 0 && day <= daysInMonth
      ? new Date(year, monthIndex, day)
      : null;
  });

  return Array.from({ length: cellCount / 7 }, (_, weekIndex) =>
    dates.slice(weekIndex * 7, weekIndex * 7 + 7),
  );
};

export default function AnalyticsScreen() {
  const db = useSQLiteContext();
  const [today] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const calendarWeeks = useMemo(
    () => createCalendarWeeks(visibleMonth),
    [visibleMonth],
  );

  const datedTransactions = useMemo(
    () =>
      transactions.map((transaction) => ({
        ...transaction,
        type: String(transaction.type).toLowerCase(),
        amount: Number(transaction.amount) || 0,
        date: parseTransactionDate(transaction.date),
      })),
    [transactions],
  );

  const loadTransactions = useCallback(async (isActive = () => true) => {
    try {
      if (isActive()) {
        setIsLoading(true);
        setLoadError("");
      }

      const rows = await getTransactions(db);

      if (isActive()) {
        setTransactions(rows);
      }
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
      loadTransactions(() => isActive);

      return () => {
        isActive = false;
      };
    }, [loadTransactions]),
  );

  const analytics = useMemo(() => {
    const range = getDayRange(selectedDate);
    const previousRange = { start: addDays(range.start, -1), end: range.start };
    const currentTotals = { income: 0, expenses: 0, categories: new Map() };
    const previousTotals = { income: 0, expenses: 0 };

    for (const transaction of datedTransactions) {
      const totals = isInRange(transaction.date, range)
        ? currentTotals
        : isInRange(transaction.date, previousRange)
          ? previousTotals
          : null;

      if (!totals) {
        continue;
      }

      if (transaction.type === "income") {
        totals.income += transaction.amount;
      } else if (transaction.type === "expense") {
        totals.expenses += transaction.amount;
        if (totals === currentTotals) {
          totals.categories.set(
            transaction.category,
            (totals.categories.get(transaction.category) || 0) +
              transaction.amount,
          );
        }
      }
    }

    const categoryEntries = Array.from(currentTotals.categories.entries())
      .sort((first, second) => second[1] - first[1])
      .map(([name, amount], index) => ({
        name,
        amount,
        percentage:
          currentTotals.expenses > 0
            ? Math.round((amount / currentTotals.expenses) * 100)
            : 0,
        color:
          categoryStyles[name]?.color ||
          categoryColors[index % categoryColors.length],
        icon: categoryStyles[name]?.icon || Wallet,
      }));

    return {
      range,
      income: currentTotals.income,
      expenses: currentTotals.expenses,
      savings: currentTotals.income - currentTotals.expenses,
      savingsChange:
        currentTotals.income -
        currentTotals.expenses -
        (previousTotals.income - previousTotals.expenses),
      categories: categoryEntries,
    };
  }, [datedTransactions, selectedDate]);

  const hasData = !isLoading && !loadError;
  const formatAmount = (amount) =>
    `${amount < 0 ? "-$" : "$"}${Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const savingsChangeLabel =
    analytics.savingsChange === 0
      ? "No change from the previous day"
      : `${analytics.savingsChange > 0 ? "Up" : "Down"} ${formatAmount(
          Math.abs(analytics.savingsChange),
        )} vs the previous day`;
  const topCategory = analytics.categories[0];
  const selectedDateLabel = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const pieData = analytics.categories.map((item) => ({
    value: item.amount,
    color: item.color,
    text: `${item.percentage}%`,
  }));
  const cashFlowMax = Math.max(analytics.income, analytics.expenses, 1);
  const cashFlowItems = [
    { label: "Income", amount: analytics.income, color: "#22C55E" },
    { label: "Expenses", amount: analytics.expenses, color: "#818CF8" },
  ];

  return (
    <View className="flex-1 bg-[#0F172A]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View className="px-5 pt-16">
          <Text className="text-2xl font-bold text-white">Analytics</Text>
          <Text className="text-slate-400 text-sm mt-2">
            Track your financial activities
          </Text>
        </View>

        <View className="mx-5 mt-7 p-4 bg-[#1E293B] rounded-2xl border border-slate-700/40">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-white font-semibold">Choose a date</Text>
              <Text className="text-slate-400 text-xs mt-1">
                View analytics for one day
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setSelectedDate(today);
                setVisibleMonth(
                  new Date(today.getFullYear(), today.getMonth(), 1),
                );
              }}
              accessibilityRole="button"
              accessibilityLabel="Show today's analytics"
              className={`flex-row items-center rounded-xl px-3 py-2 ${
                isSameDay(selectedDate, today)
                  ? "bg-indigo-500"
                  : "bg-slate-700"
              }`}
            >
              <CalendarDays color="#FFFFFF" size={16} />
              <Text className="text-white text-sm font-semibold ml-2">
                Today
              </Text>
            </Pressable>
          </View>

          <View className="flex-row items-center justify-between mt-4">
            <Pressable
              onPress={() =>
                setVisibleMonth(
                  new Date(
                    visibleMonth.getFullYear(),
                    visibleMonth.getMonth() - 1,
                    1,
                  ),
                )
              }
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              className="w-10 h-10 items-center justify-center rounded-full bg-slate-800"
            >
              <ChevronLeft color="#CBD5E1" size={20} />
            </Pressable>
            <Text className="text-white text-base font-semibold">
              {visibleMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </Text>
            <Pressable
              onPress={() =>
                setVisibleMonth(
                  new Date(
                    visibleMonth.getFullYear(),
                    visibleMonth.getMonth() + 1,
                    1,
                  ),
                )
              }
              accessibilityRole="button"
              accessibilityLabel="Next month"
              className="w-10 h-10 items-center justify-center rounded-full bg-slate-800"
            >
              <ChevronRight color="#CBD5E1" size={20} />
            </Pressable>
          </View>

          <View className="mt-3">
            <View className="flex-row">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (weekday) => (
                  <View key={weekday} className="flex-1 items-center py-2">
                    <Text className="text-slate-500 text-xs">{weekday}</Text>
                  </View>
                ),
              )}
            </View>

            {calendarWeeks.map((week, weekIndex) => (
              <View key={`week-${weekIndex}`} className="flex-row">
                {week.map((date, dayIndex) => {
                  if (!date) {
                    return (
                      <View
                        key={`empty-${weekIndex}-${dayIndex}`}
                        className="flex-1"
                        style={{ height: 40 }}
                      />
                    );
                  }

                  const selected = isSameDay(date, selectedDate);
                  const isToday = isSameDay(date, today);

                  return (
                    <Pressable
                      key={date.getDate()}
                      onPress={() => setSelectedDate(date)}
                      accessibilityRole="button"
                      accessibilityLabel={date.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                      accessibilityState={{ selected }}
                      className={`flex-1 items-center justify-center rounded-full ${
                        selected ? "bg-indigo-500" : ""
                      }`}
                      style={{ height: 40 }}
                    >
                      <Text
                        className={`text-sm ${
                          selected
                            ? "text-white font-bold"
                            : isToday
                              ? "text-indigo-300 font-bold"
                              : "text-slate-300"
                        }`}
                      >
                        {date.getDate()}
                      </Text>
                      {isToday && !selected && (
                        <View className="absolute bottom-1 w-1 h-1 rounded-full bg-indigo-400" />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
          <Text className="text-slate-400 text-xs mt-3">
            Showing data for {selectedDateLabel}
          </Text>
        </View>

        {(isLoading || loadError) && (
          <View className="mx-5 mt-4 p-4 bg-[#1E293B] rounded-2xl">
            <Text className="text-slate-300 text-sm">
              {isLoading
                ? "Loading analytics..."
                : `Could not load analytics: ${loadError}`}
            </Text>
            {loadError && (
              <Pressable
                onPress={() => loadTransactions()}
                className="mt-3 self-start rounded-xl bg-indigo-500 px-4 py-2"
              >
                <Text className="text-white text-sm font-semibold">
                  Try again
                </Text>
              </Pressable>
            )}
          </View>
        )}

        <View className="mx-5 mt-6 p-5 bg-[#312E81] rounded-3xl border border-indigo-400/20">
          <Text className="text-indigo-200 text-sm">Net Savings</Text>
          <Text className="text-white text-3xl font-bold mt-3">
            {hasData ? formatAmount(analytics.savings) : "--"}
          </Text>
          <View className="flex-row items-center mt-3">
            <TrendingUp color="#4ADE80" size={17} />
            <Text className="text-green-300 text-xs ml-2">
              {hasData ? savingsChangeLabel : "Compared with the previous day"}
            </Text>
          </View>
        </View>

        <View className="flex-row mx-5 mt-5 gap-3">
          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl">
            <ArrowDownLeft color="#22C55E" size={22} />
            <Text className="text-slate-400 text-xs mt-3">Income</Text>
            <Text className="text-white text-xl font-bold mt-1">
              {hasData ? formatAmount(analytics.income) : "--"}
            </Text>
          </View>

          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl">
            <ArrowUpRight color="#EF4444" size={22} />
            <Text className="text-slate-400 text-xs mt-3">Expenses</Text>
            <Text className="text-white text-xl font-bold mt-1">
              {hasData ? formatAmount(analytics.expenses) : "--"}
            </Text>
          </View>
        </View>

        <View className="mx-5 mt-7 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/40">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-white text-lg font-bold">
                Daily Cash Flow
              </Text>
              <Text className="text-slate-400 text-xs mt-1">
                Income and expenses on {selectedDateLabel}
              </Text>
            </View>
          </View>

          {hasData ? (
            <View className="mt-6 gap-5">
              {cashFlowItems.map((item) => {
                const progress = Math.max(
                  0,
                  Math.min(100, (item.amount / cashFlowMax) * 100),
                );

                return (
                  <View key={item.label}>
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center">
                        <View
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <Text className="text-slate-300 text-sm font-medium ml-2">
                          {item.label}
                        </Text>
                      </View>
                      <Text className="text-white text-sm font-semibold">
                        {formatAmount(item.amount)}
                      </Text>
                    </View>

                    <View className="h-2.5 bg-[#0F172A] rounded-full overflow-hidden">
                      <View
                        className="h-full rounded-full"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text className="text-slate-400 text-sm mt-6">
              {isLoading
                ? "Loading spending data..."
                : "Spending data unavailable."}
            </Text>
          )}
        </View>

        <View className="mx-5 mt-7 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/40">
          <Text className="text-white text-lg font-bold">
            Spending Categories
          </Text>
          <Text className="text-slate-400 text-xs mt-1">
            Breakdown of your expenses
          </Text>

          {hasData && analytics.categories.length > 0 ? (
            <>
              <View className="items-center mt-6">
                <PieChart
                  data={pieData}
                  donut
                  radius={100}
                  innerRadius={72}
                  innerCircleColor="#1E293B"
                  centerLabelComponent={() => (
                    <View className="items-center">
                      <Text className="text-slate-400 text-xs">Total</Text>
                      <Text className="text-white text-xl font-bold mt-1">
                        {formatAmount(analytics.expenses)}
                      </Text>
                    </View>
                  )}
                />
              </View>

              <View className="mt-7 gap-5">
                {analytics.categories.map((item) => {
                  const Icon = item.icon;

                  return (
                    <View key={item.name}>
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                          <View
                            style={{ backgroundColor: `${item.color}20` }}
                            className="w-9 h-9 rounded-xl items-center justify-center"
                          >
                            <Icon color={item.color} size={18} />
                          </View>
                          <Text className="text-white text-sm font-medium ml-3">
                            {item.name}
                          </Text>
                        </View>

                        <View className="items-end">
                          <Text className="text-white font-bold">
                            {formatAmount(item.amount)}
                          </Text>
                          <Text className="text-slate-400 text-xs mt-1">
                            {item.percentage}%
                          </Text>
                        </View>
                      </View>

                      <View className="h-1.5 bg-slate-700 rounded-full mt-3 overflow-hidden">
                        <View
                          style={{
                            width: `${item.percentage}%`,
                            backgroundColor: item.color,
                          }}
                          className="h-full rounded-full"
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          ) : (
            <Text className="text-slate-400 text-sm mt-6">
              {hasData
                ? "No expenses recorded on this day."
                : isLoading
                  ? "Loading category data..."
                  : "Category data unavailable."}
            </Text>
          )}
        </View>

        <View className="mx-5 mt-6 mb-4 p-5 bg-indigo-500/10 border border-indigo-400/20 rounded-2xl">
          <View className="flex-row items-center">
            <TrendingUp color="#818CF8" size={21} />
            <Text className="text-indigo-300 font-bold ml-2">
              Spending Insight
            </Text>
          </View>
          <Text className="text-slate-300 text-sm leading-6 mt-3">
            {hasData
              ? topCategory
                ? `${topCategory.name} is your highest spending category on ${selectedDateLabel}, at ${topCategory.percentage}% of your expenses.`
                : `No expenses were recorded on this day. Add transactions to see your spending insights.`
              : "Spending insights will appear when your transactions are available."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

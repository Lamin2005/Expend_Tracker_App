import { useMemo, useState } from "react";

import { View, Text, ScrollView, Pressable, StatusBar } from "react-native";

import { BarChart, PieChart } from "react-native-gifted-charts";

import {
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  ShoppingBag,
  Utensils,
  Car,
  Home,
} from "lucide-react-native";

const periods = ["Week", "Month", "Year"];

const chartData = {
  Week: [
    { value: 350, label: "Mon", frontColor: "#818CF8" },
    { value: 500, label: "Tue", frontColor: "#818CF8" },
    { value: 280, label: "Wed", frontColor: "#818CF8" },
    { value: 650, label: "Thu", frontColor: "#818CF8" },
    { value: 420, label: "Fri", frontColor: "#818CF8" },
    { value: 750, label: "Sat", frontColor: "#818CF8" },
    { value: 380, label: "Sun", frontColor: "#818CF8" },
  ],

  Month: [
    { value: 1800, label: "W1", frontColor: "#818CF8" },
    { value: 2400, label: "W2", frontColor: "#818CF8" },
    { value: 1500, label: "W3", frontColor: "#818CF8" },
    { value: 2900, label: "W4", frontColor: "#818CF8" },
  ],

  Year: [
    { value: 4500, label: "Jan", frontColor: "#818CF8" },
    { value: 5200, label: "Feb", frontColor: "#818CF8" },
    { value: 3800, label: "Mar", frontColor: "#818CF8" },
    { value: 6200, label: "Apr", frontColor: "#818CF8" },
    { value: 4800, label: "May", frontColor: "#818CF8" },
    { value: 7000, label: "Jun", frontColor: "#818CF8" },
  ],
};

const categories = [
  {
    name: "Shopping",
    amount: 850,
    percentage: 35,
    color: "#818CF8",
    icon: ShoppingBag,
  },
  {
    name: "Food & Drinks",
    amount: 620,
    percentage: 25,
    color: "#F59E0B",
    icon: Utensils,
  },
  {
    name: "Transportation",
    amount: 450,
    percentage: 18,
    color: "#38BDF8",
    icon: Car,
  },
  {
    name: "Housing",
    amount: 510,
    percentage: 22,
    color: "#C084FC",
    icon: Home,
  },
];

export default function AnalyticsScreen() {
  const [activePeriod, setActivePeriod] = useState("Week");

  const currentChartData = useMemo(
    () => chartData[activePeriod],
    [activePeriod],
  );

  const pieData = useMemo(
    () =>
      categories.map((item) => ({
        value: item.amount,
        color: item.color,
        text: `${item.percentage}%`,
      })),
    [],
  );

  const formatAmount = (amount) => `$${amount.toLocaleString("en-US")}`;

  return (
    <View className="flex-1 bg-[#0F172A]">
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Header */}
        <View className="px-5 pt-16">
          <Text className="text-2xl font-bold text-white">Analytics</Text>

          <Text className="text-slate-400 text-sm mt-2">
            Track your financial activities
          </Text>
        </View>

        {/* Period Filter */}
        <View className="flex-row mx-5 mt-7 bg-[#1E293B] rounded-2xl p-1">
          {periods.map((period) => {
            const active = activePeriod === period;

            return (
              <Pressable
                key={period}
                onPress={() => setActivePeriod(period)}
                className={`flex-1 py-3 rounded-xl items-center ${
                  active ? "bg-indigo-500" : ""
                }`}
              >
                <Text
                  className={`font-semibold text-sm ${
                    active ? "text-white" : "text-slate-400"
                  }`}
                >
                  {period}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Total Balance */}
        <View className="mx-5 mt-6 p-5 bg-[#312E81] rounded-3xl border border-indigo-400/20">
          <Text className="text-indigo-200 text-sm">Total Savings</Text>

          <Text className="text-white text-3xl font-bold mt-3">$2,450.00</Text>

          <View className="flex-row items-center mt-3">
            <TrendingUp color="#4ADE80" size={17} />

            <Text className="text-green-300 text-xs ml-2">
              15.8% compared to last period
            </Text>
          </View>
        </View>

        {/* Income / Expense */}
        <View className="flex-row mx-5 mt-5 gap-3">
          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl">
            <ArrowDownLeft color="#22C55E" size={22} />

            <Text className="text-slate-400 text-xs mt-3">Income</Text>

            <Text className="text-white text-xl font-bold mt-1">$5,200</Text>
          </View>

          <View className="flex-1 bg-[#1E293B] p-4 rounded-2xl">
            <ArrowUpRight color="#EF4444" size={22} />

            <Text className="text-slate-400 text-xs mt-3">Expenses</Text>

            <Text className="text-white text-xl font-bold mt-1">$2,750</Text>
          </View>
        </View>

        {/* Spending Chart */}
        <View className="mx-5 mt-7 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/40">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-white text-lg font-bold">
                Spending Overview
              </Text>

              <Text className="text-slate-400 text-xs mt-1">
                Expenses during this {activePeriod.toLowerCase()}
              </Text>
            </View>

            <View className="flex-row items-center">
              <View className="w-2 h-2 rounded-full bg-indigo-400" />
              <Text className="text-slate-400 text-xs ml-2">Expenses</Text>
            </View>
          </View>

          <View className="mt-7 ml-[-10px]">
            <BarChart
              data={currentChartData}
              barWidth={22}
              spacing={activePeriod === "Month" ? 42 : 15}
              roundedTop
              hideRules={false}
              rulesColor="#334155"
              xAxisColor="#475569"
              yAxisColor="transparent"
              yAxisTextStyle={{
                color: "#94A3B8",
                fontSize: 10,
              }}
              xAxisLabelTextStyle={{
                color: "#94A3B8",
                fontSize: 10,
              }}
              noOfSections={4}
              height={170}
              width={270}
              initialSpacing={10}
              yAxisThickness={0}
              xAxisThickness={1}
              isAnimated
            />
          </View>
        </View>

        {/* Category Breakdown */}
        <View className="mx-5 mt-7 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/40">
          <Text className="text-white text-lg font-bold">
            Spending Categories
          </Text>

          <Text className="text-slate-400 text-xs mt-1">
            Breakdown of your expenses
          </Text>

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
                    $2,430
                  </Text>
                </View>
              )}
            />
          </View>

          <View className="mt-7 gap-5">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <View key={item.name}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <View
                        style={{
                          backgroundColor: `${item.color}20`,
                        }}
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
        </View>

        {/* Insight */}
        <View className="mx-5 mt-6 mb-4 p-5 bg-indigo-500/10 border border-indigo-400/20 rounded-2xl">
          <View className="flex-row items-center">
            <TrendingUp color="#818CF8" size={21} />

            <Text className="text-indigo-300 font-bold ml-2">
              Spending Insight
            </Text>
          </View>

          <Text className="text-slate-300 text-sm leading-6 mt-3">
            Shopping is your highest spending category. Consider setting a
            monthly shopping budget to manage your expenses better.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

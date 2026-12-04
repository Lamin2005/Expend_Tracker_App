import { Link } from "expo-router";
import {
  ArrowRight,
  ChartNoAxesColumn,
  ShieldCheck,
  WalletCards,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      eyebrow: "Welcome to Expense Tracker",
      title: "A clearer way to manage your money.",
      description:
        "Build better spending habits with one simple view of your income, expenses, and financial progress.",
      icon: WalletCards,
      label: "Track every expense",
      detail: "Keep your spending organized",
    },
    {
      eyebrow: "See the bigger picture",
      title: "Understand where your money goes.",
      description:
        "Review spending patterns and turn everyday transactions into useful insights.",
      icon: ChartNoAxesColumn,
      label: "Understand your habits",
      detail: "See your spending trends",
    },
    {
      eyebrow: "Build lasting habits",
      title: "Take control of your financial future.",
      description:
        "Stay aware of your money and make confident choices that support your goals.",
      icon: ShieldCheck,
      label: "Stay in control",
      detail: "Make confident choices",
    },
  ];

  const activeContent = steps[activeStep];
  const ActiveIcon = activeContent.icon;

  const goToNextStep = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-dark">
      <View className="flex-1 px-6 pb-6">
        <View className="mt-3 flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary">
            <WalletCards color="#FFFFFF" size={23} strokeWidth={2.2} />
          </View>
          <View className="ml-3">
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted">
              Expense
            </Text>
            <Text className="text-lg font-bold text-white">Tracker</Text>
          </View>
        </View>

        <View className="mt-14">
          <View className="mb-5 h-1.5 w-16 rounded-full bg-primary" />
          <Text className="text-sm font-bold uppercase tracking-widest text-primary">
            {activeContent.eyebrow}
          </Text>
          <Text className="mt-3 max-w-sm text-4xl font-bold leading-[46px] text-white">
            {activeContent.title}
          </Text>
          <Text className="mt-4 max-w-md text-base leading-7 text-muted">
            {activeContent.description}
          </Text>
        </View>

        <View className="mt-9">
          <View className="flex-row items-center rounded-2xl border border-[#334155] bg-surface p-5">
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/20">
              <ActiveIcon color="#818CF8" size={23} />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-base font-bold text-white">
                {activeContent.label}
              </Text>
              <Text className="mt-1 text-sm text-muted">
                {activeContent.detail}
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-auto">
          <View className="mb-5 flex-row justify-center">
            {steps.map((_, index) => (
              <Pressable
                key={index}
                onPress={() => setActiveStep(index)}
                className="mx-1 h-4 justify-center"
              >
                <View
                  className={`h-1.5 rounded-full ${
                    index === activeStep
                      ? "w-7 bg-primary"
                      : "w-1.5 bg-surfaceLight"
                  }`}
                />
              </Pressable>
            ))}
          </View>

          {activeStep === steps.length - 1 ? (
            <Link href="/(tabs)" asChild>
              <Pressable className="h-14 flex-row items-center justify-center rounded-2xl bg-primary active:opacity-90">
                <Text className="mr-2 text-base font-bold text-white">
                  Get started
                </Text>
                <ArrowRight color="#FFFFFF" size={20} strokeWidth={2.5} />
              </Pressable>
            </Link>
          ) : (
            <Pressable
              onPress={goToNextStep}
              className="h-14 flex-row items-center justify-center rounded-2xl bg-primary active:opacity-90"
            >
              <Text className="mr-2 text-base font-bold text-white">Next</Text>
              <ArrowRight color="#FFFFFF" size={20} strokeWidth={2.5} />
            </Pressable>
          )}
          <Text className="mt-4 text-center text-xs text-muted">
            Start building a healthier financial routine
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

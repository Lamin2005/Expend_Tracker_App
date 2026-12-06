import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, CalendarDays } from "lucide-react-native";
import { useSQLiteContext } from "expo-sqlite";
import {
  createTransaction,
  getTransactionById,
  updateTransaction,
} from "../../../services/transactionService";

const categoriesByType = {
  Expense: [
    "Food & Drinks",
    "Shopping",
    "Transportation",
    "Housing",
    "Bills",
    "Other",
  ],
  Income: ["Salary", "Freelance", "Investment", "Gift", "Other"],
};

const today = new Date().toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function AddTransactionScreen() {
  const db = useSQLiteContext();
  const { transactionId: routeTransactionId } = useLocalSearchParams();
  const transactionId = Array.isArray(routeTransactionId)
    ? routeTransactionId[0]
    : routeTransactionId;
  const isEditing = Boolean(transactionId);
  const [type, setType] = useState("Expense");
  const [amount, setAmount] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingTransaction, setIsLoadingTransaction] =
    useState(isEditing);

  useEffect(() => {
    if (!transactionId) {
      return;
    }

    let isActive = true;

    const loadTransaction = async () => {
      try {
        const transaction = await getTransactionById(db, transactionId);
        if (!isActive) {
          return;
        }
        if (!transaction) {
          Alert.alert(
            "Transaction not found",
            "It may have already been deleted.",
            [{ text: "OK", onPress: () => router.back() }],
          );
          return;
        }

        setType(
          transaction.type.toLowerCase() === "income" ? "Income" : "Expense",
        );
        setAmount(String(transaction.amount));
        setTitle(transaction.title);
        setCategory(transaction.category);
        setDate(transaction.date);
        setNote(transaction.note || "");
      } catch (error) {
        if (isActive) {
          Alert.alert(
            "Could not load transaction",
            error instanceof Error ? error.message : "Please try again.",
            [{ text: "OK", onPress: () => router.back() }],
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingTransaction(false);
        }
      }
    };

    loadTransaction();

    return () => {
      isActive = false;
    };
  }, [db, transactionId]);

  const handleSave = async () => {
    if (isLoadingTransaction) {
      return;
    }

    const parsedAmount = Number(amount);
    if (
      !amount.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      Alert.alert("Check amount", "Enter an amount greater than zero.");
      return;
    }

    if (!title.trim()) {
      Alert.alert("Add a description", "Enter a name for this transaction.");
      return;
    }

    if (!category) {
      Alert.alert(
        "Choose a category",
        "Select a category for this transaction.",
      );
      return;
    }

    if (!date.trim()) {
      Alert.alert("Add a date", "Enter a date for this transaction.");
      return;
    }

    setIsSaving(true);
    try {
      const transactionData = {
        type: type.toLowerCase(),
        amount: parsedAmount,
        title: title.trim(),
        category,
        date: date.trim(),
        note: note.trim(),
      };

      if (isEditing) {
        await updateTransaction(db, transactionId, transactionData);
      } else {
        await createTransaction(db, transactionData);
      }

      Alert.alert(
        isEditing ? "Transaction updated" : "Transaction saved",
        isEditing
          ? "Your changes have been saved."
          : "Your transaction was added.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (error) {
      Alert.alert(
        "Could not save transaction",
        error instanceof Error
          ? error.message
          : "Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  let saveButtonLabel = isEditing ? "Save Changes" : "Save Transaction";
  if (isSaving) {
    saveButtonLabel = "Saving...";
  }
  if (isLoadingTransaction) {
    saveButtonLabel = "Loading transaction...";
  }

  return (
    <View className="flex-1 bg-[#0F172A]">
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 36 }}
        >
          <View className="px-5 pt-14">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              className="w-11 h-11 rounded-full bg-[#1E293B] border border-slate-700 items-center justify-center"
            >
              <ArrowLeft color="#F8FAFC" size={21} />
            </Pressable>

            <Text className="text-2xl font-bold text-white mt-6">
              {isEditing ? "Edit Transaction" : "Add Transaction"}
            </Text>
            <Text className="text-slate-400 text-sm mt-2">
              {isEditing
                ? "Update your income or expense details"
                : "Record your income or an expense"}
            </Text>
          </View>

          <View className="mx-5 mt-7 flex-row bg-[#1E293B] rounded-2xl p-1 border border-slate-700/50">
            {["Expense", "Income"].map((item) => {
              const active = type === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    setType(item);
                    setCategory("");
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  className={`flex-1 py-3 rounded-xl items-center ${
                    active ? "bg-indigo-500" : ""
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      active ? "text-white" : "text-slate-400"
                    }`}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="mx-5 mt-5 p-5 bg-[#1E293B] rounded-3xl border border-slate-700/50">
            <Text className="text-slate-400 text-sm">Amount</Text>
            <View className="flex-row items-center mt-3">
              <Text className="text-indigo-300 text-3xl font-bold mr-2">$</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#64748B"
                keyboardType="decimal-pad"
                accessibilityLabel="Transaction amount"
                className="flex-1 text-white text-3xl font-bold py-1"
              />
            </View>
          </View>

          <View className="mx-5 mt-6">
            <Text className="text-white text-sm font-semibold mb-2">
              Description
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="What was this transaction for?"
              placeholderTextColor="#64748B"
              accessibilityLabel="Transaction description"
              className="h-14 bg-[#1E293B] border border-slate-700/60 rounded-2xl px-4 text-white text-sm"
            />
          </View>

          <View className="mx-5 mt-6">
            <Text className="text-white text-sm font-semibold mb-3">
              Category
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {categoriesByType[type].map((item) => {
                const active = category === item;

                return (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    className={`px-4 py-3 rounded-xl border ${
                      active
                        ? "bg-indigo-500 border-indigo-400"
                        : "bg-[#1E293B] border-slate-700/60"
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        active ? "text-white" : "text-slate-300"
                      }`}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="mx-5 mt-6">
            <Text className="text-white text-sm font-semibold mb-2">Date</Text>
            <View className="h-14 flex-row items-center bg-[#1E293B] border border-slate-700/60 rounded-2xl px-4">
              <CalendarDays color="#818CF8" size={19} />
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="MMM D, YYYY"
                placeholderTextColor="#64748B"
                accessibilityLabel="Transaction date"
                className="flex-1 text-white text-sm ml-3"
              />
            </View>
          </View>

          <View className="mx-5 mt-6">
            <Text className="text-white text-sm font-semibold mb-2">
              Note{" "}
              <Text className="text-slate-500 font-normal">· Optional</Text>
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor="#64748B"
              multiline
              textAlignVertical="top"
              accessibilityLabel="Optional transaction note"
              className="min-h-24 bg-[#1E293B] border border-slate-700/60 rounded-2xl px-4 py-4 text-white text-sm"
            />
          </View>

          <Pressable
            onPress={handleSave}
            disabled={isSaving || isLoadingTransaction}
            accessibilityRole="button"
            className={`mx-5 mt-8 rounded-2xl py-4 items-center ${
              isSaving || isLoadingTransaction
                ? "bg-indigo-500/60"
                : "bg-indigo-500 active:opacity-80"
            }`}
          >
            <Text className="text-white font-bold text-base">
              {saveButtonLabel}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

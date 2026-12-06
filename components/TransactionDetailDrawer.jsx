import { useCallback, useEffect, useMemo, useRef } from "react";
import { View, Text, Pressable } from "react-native";
import { Pencil, Trash2 } from "lucide-react-native";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from "@gorhom/bottom-sheet";

export default function TransactionDetailDrawer({
  transaction,
  onClose,
  onEdit,
  onDelete,
}) {
  const bottomSheetRef = useRef(null);
  const pendingEditRef = useRef(false);

  const snapPoints = useMemo(() => ["70%", "80%"], []);

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    [],
  );

  const handleDismiss = useCallback(() => {
    const shouldEdit = pendingEditRef.current;
    pendingEditRef.current = false;
    onClose?.();
    if (shouldEdit) {
      onEdit?.(transaction);
    }
  }, [onClose, onEdit, transaction]);

  const handleEdit = () => {
    pendingEditRef.current = true;
    bottomSheetRef.current?.dismiss();
  };

  useEffect(() => {
    bottomSheetRef.current?.present();
  }, []);

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={1}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      backgroundStyle={{ backgroundColor: "#1E293B" }}
      handleIndicatorStyle={{ backgroundColor: "#64748B" }}
    >
      <BottomSheetView className="flex-1 px-6 pt-4">
        <Text className="text-white text-xl font-bold">
          Transaction Details
        </Text>

        <View className="items-center py-8">
          <Text className="text-slate-400 text-sm">
            Amount
          </Text>

          <Text className="text-white text-4xl font-bold mt-2">
            ${transaction?.amount}
          </Text>

          <Text className="text-slate-400 mt-2">
            {transaction?.type}
          </Text>
        </View>

        <View className="gap-5">
          <DetailItem label="Title" value={transaction?.title} />
          <DetailItem label="Category" value={transaction?.category} />
          <DetailItem label="Date" value={transaction?.date} />
          <DetailItem label="Note" value={transaction?.note || "No note"} />
        </View>

        <View className="flex-row gap-3 mt-8">
          <Pressable
            onPress={handleEdit}
            accessibilityRole="button"
            className="flex-1 flex-row items-center justify-center bg-indigo-500 rounded-xl p-4"
          >
            <Pencil color="#FFFFFF" size={18} />
            <Text className="text-white text-center font-semibold ml-2">
              Edit
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onDelete?.(transaction)}
            accessibilityRole="button"
            className="flex-1 flex-row items-center justify-center bg-red-500/20 border border-red-400/40 rounded-xl p-4"
          >
            <Trash2 color="#F87171" size={18} />
            <Text className="text-red-300 text-center font-semibold ml-2">
              Delete
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => bottomSheetRef.current?.dismiss()}
          className="bg-slate-700 rounded-xl p-4 mt-3"
        >
          <Text className="text-white text-center font-semibold">Close</Text>
        </Pressable>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

function DetailItem({ label, value }) {
  return (
    <View className="flex-row justify-between border-b border-slate-700 pb-3">
      <Text className="text-slate-400">{label}</Text>
      <Text className="text-white font-medium">{value}</Text>
    </View>
  );
}

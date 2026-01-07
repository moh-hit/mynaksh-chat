import { Pressable, StyleSheet, Text, View } from "react-native";
import { useChatStore } from "@/store/chat-store";
import { useCallback } from "react";
import { Colors } from "@/constants/colors";

export function ChatHeader() {
  const { endSession } = useChatStore();

  const handleEndChat = useCallback(() => {
    endSession();
  }, [endSession]);

  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Astrologer Vikram</Text>
        </View>
      </View>

      <Pressable style={styles.endButton} onPress={handleEndChat}>
        <Text style={styles.endButtonText}>End Chat</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerInfo: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  endButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.errorLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.errorLighter,
  },
  endButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.error,
  },
});

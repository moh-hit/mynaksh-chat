import { FlashList } from "@shopify/flash-list";
import React, { useCallback, useMemo } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { ChatInput } from "@/components/chat/ChatInput";
import { EndSessionOverlay } from "@/components/chat/EndSessionOverlay";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { useChatStore } from "@/store/chat-store";
import { Colors } from "@/constants/colors";
import type { Message } from "@/types/chat";
import { ChatHeader } from "@/components/chat/ChatHeader";

function ReactionBackdrop() {
  const { activeReactionMessageId, setActiveReactionMessageId } =
    useChatStore();

  const handleDismiss = useCallback(() => {
    setActiveReactionMessageId(null);
  }, [setActiveReactionMessageId]);

  if (!activeReactionMessageId) return null;

  return (
    <TouchableWithoutFeedback onPress={handleDismiss}>
      <View style={styles.backdrop} />
    </TouchableWithoutFeedback>
  );
}

export default function ChatScreen() {
  const { messages, activeReactionMessageId } = useChatStore();

  const messageMap = useMemo(() => {
    const map = new Map<string, Message>();
    messages.forEach((msg) => map.set(msg.id, msg));
    return map;
  }, [messages]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => {
      const replyToMessage = item.replyTo
        ? messageMap.get(item.replyTo)
        : undefined;
      return <MessageBubble message={item} replyToMessage={replyToMessage} />;
    },
    [messageMap]
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <KeyboardAvoidingView
          style={styles.keyboardAvoid}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <ChatHeader />

          <View
            style={[
              styles.messagesContainer,
              activeReactionMessageId && styles.messagesContainerActive,
            ]}
          >
            <FlashList<Message>
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              extraData={messages}
              contentContainerStyle={styles.messagesList}
              showsVerticalScrollIndicator={false}
              keyboardDismissMode="interactive"
              keyboardShouldPersistTaps="handled"
            />
          </View>

          <ReactionBackdrop />

          <ChatInput />
        </KeyboardAvoidingView>

        <EndSessionOverlay />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  safeArea: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
  },
  messagesContainerActive: {
    zIndex: 1001,
  },
  messagesList: {
    paddingVertical: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.transparent,
    zIndex: 999,
  },
});

import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useChatStore } from "@/store/chat-store";
import { Colors } from "@/constants/colors";
import { ReplyPreview } from "./ReplyPreview";

export function ChatInput() {
  const [text, setText] = useState("");
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const { replyingTo, sendMessage } = useChatStore();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (replyingTo) {
      inputRef.current?.focus();
    }
  }, [replyingTo]);

  const handleSend = useCallback(() => {
    if (!text.trim()) return;

    sendMessage(text.trim());
    setText("");
    inputRef.current?.clear();
    Keyboard.dismiss();
  }, [text, sendMessage]);

  const canSend = text.trim().length > 0;

  return (
    <>
      {replyingTo && <ReplyPreview message={replyingTo} />}

      <View
        style={[
          styles.container,
          { paddingBottom: keyboardVisible ? 10 : 10 + insets.bottom },
        ]}
      >
        <View style={styles.inputWrapper}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Type your message..."
            placeholderTextColor={Colors.textQuaternary}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={1000}
          />
        </View>

        <Pressable
          style={[
            styles.sendButton,
            canSend ? styles.sendButtonActive : styles.sendButtonInactive,
          ]}
          onPress={handleSend}
          disabled={!canSend}
        >
          <Feather
            name="send"
            size={20}
            color={canSend ? Colors.textInverse : Colors.textQuaternary}
          />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 10,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingBottom: 10,
    paddingTop: 2,
    minHeight: 44,
    maxHeight: 120,
    justifyContent: "center",
  },
  input: {
    fontSize: 16,
    color: Colors.textPrimary,
    lineHeight: 22,
    textAlignVertical: "center",
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonActive: {
    backgroundColor: Colors.primary,
  },
  sendButtonInactive: {
    backgroundColor: Colors.border,
  },
});

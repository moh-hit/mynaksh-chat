import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";

import { useChatStore } from "@/store/chat-store";
import type { Message } from "@/types/chat";
import { Colors } from "@/constants/colors";
import { FeedbackChips } from "./FeedbackChips";
import { ReactionBar } from "./ReactionBar";

interface MessageBubbleProps {
  message: Message;
  replyToMessage?: Message;
}

const SWIPE_THRESHOLD = 60;
const MAX_SWIPE = 80;
const MAX_REPLY_PREVIEW_CHARS = 50;

const truncateText = (text: string, maxLength: number) => {
  const normalized = text.replace(/\n/g, " ");
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return normalized.slice(0, maxLength).trim() + "...";
};

interface ReactionBadgeProps {
  emoji: string;
  isUserMessage: boolean;
  messageId: string;
}

function ReactionBadge({
  emoji,
  isUserMessage,
  messageId,
}: ReactionBadgeProps) {
  const { removeReaction } = useChatStore();
  const scale = useSharedValue(1);
  const prevEmoji = useRef(emoji);

  // Trigger bounce animation when emoji changes
  useEffect(() => {
    if (prevEmoji.current !== emoji) {
      scale.value = withSequence(
        withTiming(1.2, { duration: 100 }),
        withTiming(1, { duration: 80 })
      );
      prevEmoji.current = emoji;
    }
  }, [emoji]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withTiming(1.15, { duration: 60 }),
      withTiming(0, { duration: 80 })
    );
    setTimeout(() => {
      removeReaction(messageId, emoji);
    }, 140);
  }, [messageId, emoji, removeReaction]);

  return (
    <Animated.View
      entering={ZoomIn.duration(150)}
      style={[
        styles.reactionFloating,
        isUserMessage
          ? styles.reactionFloatingLeft
          : styles.reactionFloatingRight,
        animatedStyle,
      ]}
    >
      <Pressable
        style={({ pressed }) => [
          styles.reactionBadge,
          pressed && styles.reactionBadgePressed,
        ]}
        onPress={handlePress}
      >
        <Text style={styles.reactionEmoji}>{emoji}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function MessageBubble({
  message: currentMessage,
  replyToMessage,
}: MessageBubbleProps) {
  const { setReplyingTo, setActiveReactionMessageId, activeReactionMessageId } =
    useChatStore();

  const translateX = useSharedValue(0);

  const isUserMessage = currentMessage.sender === "user";
  const isSystemMessage = currentMessage.type === "event";
  const isAIMessage = currentMessage.type === "ai";
  const showReactionBar = activeReactionMessageId === currentMessage.id;

  const handleReply = useCallback(() => {
    setReplyingTo(currentMessage);
  }, [currentMessage, setReplyingTo]);

  const handleLongPress = useCallback(() => {
    setActiveReactionMessageId(currentMessage.id);
  }, [currentMessage.id, setActiveReactionMessageId]);

  const panGesture = Gesture.Pan()
    .enabled(!showReactionBar)
    .activeOffsetX(isUserMessage ? -10 : 10)
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      let clampedX: number;
      if (isUserMessage) {
        // Left swipe for user messages (negative values)
        clampedX = Math.max(Math.min(event.translationX, 0), -MAX_SWIPE);
      } else {
        // Right swipe for other messages (positive values)
        clampedX = Math.min(Math.max(event.translationX, 0), MAX_SWIPE);
      }
      translateX.value = clampedX;
    })
    .onEnd(() => {
      if (Math.abs(translateX.value) >= SWIPE_THRESHOLD) {
        runOnJS(handleReply)();
      }
      translateX.value = withTiming(0, { duration: 150 });
    });

  const longPressGesture = Gesture.LongPress()
    .enabled(!showReactionBar)
    .minDuration(400)
    .onStart(() => {
      runOnJS(handleLongPress)();
    });

  const composedGesture = Gesture.Race(panGesture, longPressGesture);

  const animatedBubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const animatedReplyIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      [0, 1]
    ),
    transform: [
      {
        scale: interpolate(
          Math.abs(translateX.value),
          [0, SWIPE_THRESHOLD],
          [0.5, 1]
        ),
      },
    ],
  }));

  if (isSystemMessage) {
    return (
      <View style={styles.systemContainer}>
        <View style={styles.systemBubble}>
          <Text style={styles.systemText}>{currentMessage.text}</Text>
        </View>
      </View>
    );
  }

  const getSenderLabel = () => {
    switch (currentMessage.sender) {
      case "ai_astrologer":
        return "AI Astrologer";
      case "human_astrologer":
        return "Astrologer Vikram";
      default:
        return null;
    }
  };

  const senderLabel = getSenderLabel();

  return (
    <View style={[styles.container, isUserMessage && styles.containerRight]}>
      {!isUserMessage && (
        <Animated.View
          style={[styles.replyIconContainer, animatedReplyIconStyle]}
        >
          <Feather
            name="corner-up-left"
            size={20}
            color={Colors.textTertiary}
          />
        </Animated.View>
      )}

      <View
        style={[
          styles.bubbleWrapper,
          isUserMessage && styles.bubbleWrapperRight,
          showReactionBar && styles.bubbleWrapperActive,
        ]}
      >
        {showReactionBar && (
          <ReactionBar
            messageId={currentMessage.id}
            isUserMessage={isUserMessage}
          />
        )}

        <GestureDetector gesture={composedGesture}>
          <Animated.View style={animatedBubbleStyle}>
            {senderLabel && (
              <Text style={styles.senderLabel}>{senderLabel}</Text>
            )}

            {replyToMessage && (
              <View style={styles.replyPreview}>
                <View style={styles.replyBar} />
                <Text style={styles.replyText} numberOfLines={1}>
                  {truncateText(replyToMessage.text, MAX_REPLY_PREVIEW_CHARS)}
                </Text>
              </View>
            )}

            <View style={styles.bubbleContainer}>
              <View
                style={[
                  styles.bubble,
                  isUserMessage ? styles.userBubble : styles.otherBubble,
                  isAIMessage && styles.aiBubble,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    isAIMessage && styles.aiMessageText,
                    isUserMessage && styles.userMessageText,
                  ]}
                >
                  {currentMessage.text}
                </Text>
              </View>

              {currentMessage.reactions &&
                currentMessage.reactions.length > 0 && (
                  <ReactionBadge
                    emoji={currentMessage.reactions[0].emoji}
                    isUserMessage={isUserMessage}
                    messageId={currentMessage.id}
                  />
                )}
            </View>
          </Animated.View>
        </GestureDetector>

        {isAIMessage && currentMessage.hasFeedback && (
          <FeedbackChips message={currentMessage} />
        )}
      </View>

      {isUserMessage && (
        <Animated.View
          style={[styles.replyIconContainerRight, animatedReplyIconStyle]}
        >
          <Feather
            name="corner-up-left"
            size={20}
            color={Colors.textTertiary}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
    paddingHorizontal: 12,
  },
  containerRight: {
    justifyContent: "flex-end",
  },
  replyIconContainer: {
    position: "absolute",
    left: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  replyIconContainerRight: {
    position: "absolute",
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  bubbleWrapper: {
    maxWidth: "80%",
    zIndex: 1,
  },
  bubbleWrapperRight: {
    alignItems: "flex-end",
  },
  bubbleWrapperActive: {
    zIndex: 1001,
  },
  senderLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginBottom: 4,
    marginLeft: 4,
  },
  replyPreview: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    padding: 8,
    marginBottom: 4,
    minWidth: 180,
  },
  replyBar: {
    width: 3,
    height: "100%",
    minHeight: 16,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginRight: 8,
  },
  replyText: {
    fontSize: 12,
    color: Colors.textTertiary,
    flex: 1,
  },
  bubbleContainer: {
    position: "relative",
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: Colors.warningLight,
    borderWidth: 1,
    borderColor: Colors.warning,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: Colors.backgroundTertiary,
    borderBottomLeftRadius: 4,
  },
  aiBubble: {
    backgroundColor: Colors.primary,
  },
  aiMessageText: {
    color: Colors.white,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  userMessageText: {
    color: Colors.textPrimary,
  },
  systemContainer: {
    alignItems: "center",
    marginVertical: 12,
  },
  systemBubble: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  systemText: {
    fontSize: 13,
    color: Colors.primary,
    textAlign: "center",
  },
  reactionFloating: {
    position: "absolute",
    bottom: -8,
  },
  reactionFloatingRight: {
    right: -6,
  },
  reactionFloatingLeft: {
    left: -6,
  },
  reactionBadge: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 6,
    paddingVertical: 3,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reactionBadgePressed: {
    backgroundColor: Colors.backgroundTertiary,
    transform: [{ scale: 0.95 }],
  },
  reactionEmoji: {
    fontSize: 14,
  },
});

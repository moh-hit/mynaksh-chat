import React, { useCallback, useState } from "react";
import { StyleSheet, Pressable, Text } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { REACTION_EMOJIS } from "@/types/chat";
import { useChatStore } from "@/store/chat-store";
import { Colors } from "@/constants/colors";

interface ReactionBarProps {
  messageId: string;
  isUserMessage?: boolean;
}

export function ReactionBar({ messageId, isUserMessage }: ReactionBarProps) {
  const { addReaction, setActiveReactionMessageId } = useChatStore();
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);

  const handleSelectEmoji = useCallback(
    (emoji: string) => {
      setSelectedEmoji(emoji);

      setTimeout(() => {
        addReaction(messageId, emoji);
        setActiveReactionMessageId(null);
      }, 120);
    },
    [messageId, addReaction, setActiveReactionMessageId]
  );

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      exiting={FadeOut.duration(80)}
      layout={LinearTransition.duration(200)}
      style={[styles.container, isUserMessage && styles.containerRight]}
    >
      {REACTION_EMOJIS.map((emoji, index) => (
        <EmojiButton
          key={emoji}
          emoji={emoji}
          index={index}
          isSelected={selectedEmoji === emoji}
          onPress={handleSelectEmoji}
        />
      ))}
    </Animated.View>
  );
}

interface EmojiButtonProps {
  emoji: string;
  index: number;
  isSelected: boolean;
  onPress: (emoji: string) => void;
}

function EmojiButton({ emoji, index, isSelected, onPress }: EmojiButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    // Pop animation then shrink away
    scale.value = withSequence(
      withTiming(1.3, { duration: 60 }),
      withTiming(0.85, { duration: 60 })
    );
    onPress(emoji);
  }, [emoji, onPress]);

  return (
    <Animated.View
      entering={FadeIn.delay(index * 20).duration(120)}
      style={animatedStyle}
    >
      <Pressable
        style={[styles.emojiButton, isSelected && styles.emojiButtonSelected]}
        onPress={handlePress}
      >
        <Text style={styles.emoji}>{emoji}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: -52,
    left: 0,
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingHorizontal: 6,
    paddingVertical: 6,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 12,
    gap: 2,
    zIndex: 1000,
  },
  containerRight: {
    left: undefined,
    right: 0,
  },
  emojiButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.transparent,
  },
  emojiButtonSelected: {
    backgroundColor: Colors.primaryMedium,
  },
  emoji: {
    fontSize: 26,
  },
});

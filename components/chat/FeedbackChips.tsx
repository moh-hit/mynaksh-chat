import React, { useCallback } from "react";
import { StyleSheet, View, Pressable, Text } from "react-native";
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import type { Message, DislikeFeedbackReason } from "@/types/chat";
import { DISLIKE_FEEDBACK_OPTIONS } from "@/types/chat";
import { useChatStore } from "@/store/chat-store";
import { Colors } from "@/constants/colors";

interface FeedbackChipsProps {
  message: Message;
}

export function FeedbackChips({ message }: FeedbackChipsProps) {
  const {
    updateFeedback,
    addDislikeFeedbackReason,
    removeDislikeFeedbackReason,
  } = useChatStore();

  const isLiked = message.feedbackType === "liked";
  const isDisliked = message.feedbackType === "disliked";

  const handleLike = useCallback(() => {
    updateFeedback(message.id, isLiked ? null : "liked");
  }, [message.id, isLiked, updateFeedback]);

  const handleDislike = useCallback(() => {
    updateFeedback(message.id, isDisliked ? null : "disliked");
  }, [message.id, isDisliked, updateFeedback]);

  const handleChipToggle = useCallback(
    (reason: DislikeFeedbackReason) => {
      const isSelected = message.dislikeFeedbackReasons?.includes(reason);
      if (isSelected) {
        removeDislikeFeedbackReason(message.id, reason);
      } else {
        addDislikeFeedbackReason(message.id, reason);
      }
    },
    [
      message.id,
      message.dislikeFeedbackReasons,
      addDislikeFeedbackReason,
      removeDislikeFeedbackReason,
    ]
  );

  return (
    <Animated.View
      style={styles.container}
      layout={LinearTransition.duration(200)}
    >
      <View style={styles.buttonsRow}>
        <Pressable
          style={[
            styles.feedbackButton,
            isLiked && styles.feedbackButtonActive,
          ]}
          onPress={handleLike}
        >
          <Feather
            name="thumbs-up"
            size={16}
            color={isLiked ? Colors.success : Colors.textTertiary}
          />
        </Pressable>

        <Pressable
          style={[
            styles.feedbackButton,
            isDisliked && styles.feedbackButtonActiveDislike,
          ]}
          onPress={handleDislike}
        >
          <Feather
            name="thumbs-down"
            size={16}
            color={isDisliked ? Colors.error : Colors.textTertiary}
          />
        </Pressable>
      </View>

      {isDisliked && (
        <Animated.View
          entering={FadeInDown.duration(300)}
          exiting={FadeOutUp.duration(200)}
          style={styles.chipsContainer}
        >
          <Text style={styles.chipsLabel}>What went wrong?</Text>
          <View style={styles.chipsRow}>
            {DISLIKE_FEEDBACK_OPTIONS.map((option, index) => {
              const isSelected = message.dislikeFeedbackReasons?.includes(
                option.key
              );
              return (
                <Animated.View
                  key={option.key}
                  entering={FadeInDown.delay(index * 50).duration(200)}
                >
                  <Pressable
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => handleChipToggle(option.key)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  buttonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reactionBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reactionEmoji: {
    fontSize: 14,
  },
  feedbackButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.backgroundTertiary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  feedbackButtonActive: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
  },
  feedbackButtonActiveDislike: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.error,
  },
  chipsContainer: {
    marginTop: 8,
  },
  chipsLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginBottom: 6,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    backgroundColor: Colors.backgroundTertiary,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.error,
  },
  chipText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.error,
    fontWeight: "500",
  },
});

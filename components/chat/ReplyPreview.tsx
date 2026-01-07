import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

import type { Message } from '@/types/chat';
import { useChatStore } from '@/store/chat-store';
import { Colors } from '@/constants/colors';

interface ReplyPreviewProps {
  message: Message;
}

const MAX_PREVIEW_CHARS = 50;

export function ReplyPreview({ message }: ReplyPreviewProps) {
  const { clearReply } = useChatStore();

  const getSenderName = () => {
    switch (message.sender) {
      case 'user':
        return 'You';
      case 'ai_astrologer':
        return 'AI Astrologer';
      case 'human_astrologer':
        return 'Astrologer Vikram';
      case 'system':
        return 'System';
      default:
        return 'Unknown';
    }
  };

  const getPreviewText = () => {
    const text = message.text.replace(/\n/g, ' ');
    if (text.length <= MAX_PREVIEW_CHARS) {
      return text;
    }
    return text.slice(0, MAX_PREVIEW_CHARS).trim() + '...';
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(150)}
      layout={LinearTransition.duration(200)}
      style={styles.container}
    >
      <View style={styles.accentBar} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Feather name="corner-up-left" size={14} color={Colors.primary} />
          <Text style={styles.replyingToLabel}>Replying to </Text>
          <Text style={styles.senderName}>{getSenderName()}</Text>
        </View>
        <Text style={styles.messagePreview} numberOfLines={1}>
          {getPreviewText()}
        </Text>
      </View>

      <Pressable style={styles.closeButton} onPress={clearReply} hitSlop={8}>
        <Feather name="x" size={20} color={Colors.textTertiary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  accentBar: {
    width: 3,
    height: '100%',
    minHeight: 36,
    backgroundColor: Colors.primary,
    borderRadius: 2,
    marginRight: 10,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  replyingToLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginLeft: 4,
  },
  senderName: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  messagePreview: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

import { create } from "zustand";
import type {
  ChatStore,
  Message,
  FeedbackType,
  DislikeFeedbackReason,
} from "@/types/chat";

const DEFAULT_MESSAGE: Message = {
  id: "1",
  sender: "system",
  text: "Your session with Astrologer Vikram has started.",
  timestamp: 1734681480000,
  type: "event",
};

const INITIAL_MESSAGES: Message[] = [
  DEFAULT_MESSAGE,
  {
    id: "2",
    sender: "user",
    text: "Namaste. I am feeling very anxious about my current job. Can you look at my chart?",
    timestamp: 1734681600000,
    type: "text",
  },
  {
    id: "3",
    sender: "ai_astrologer",
    text: "Namaste! I am analyzing your birth details. Currently, you are running through Shani Mahadasha. This often brings pressure but builds resilience.",
    timestamp: 1734681660000,
    type: "ai",
    hasFeedback: true,
    feedbackType: "liked",
  },
  {
    id: "4",
    sender: "human_astrologer",
    text: "I see the same. Look at your 6th house; Saturn is transiting there. This is why you feel the workload is heavy.",
    timestamp: 1734681720000,
    type: "human",
  },
  {
    id: "5",
    sender: "user",
    text: "Is there any remedy for this? I find it hard to focus.",
    timestamp: 1734681780000,
    type: "text",
    replyTo: "4",
  },
  {
    id: "6",
    sender: "ai_astrologer",
    text: "I suggest chanting the Shani Mantra 108 times on Saturdays. Would you like the specific mantra text?",
    timestamp: 1734681840000,
    type: "ai",
    hasFeedback: true,
    feedbackType: null,
  },
];

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: INITIAL_MESSAGES,
  replyingTo: null,
  activeReactionMessageId: null,
  sessionEnded: false,
  showEndModal: false,
  rating: 0,

  addReaction: (messageId: string, emoji: string) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId) return msg;

        const currentReaction = msg.reactions?.[0];

        // If same emoji, remove it (toggle off)
        if (currentReaction?.emoji === emoji) {
          return {
            ...msg,
            reactions: [],
          };
        }

        // Otherwise, replace with new emoji (one reaction per user)
        return {
          ...msg,
          reactions: [{ emoji }],
        };
      }),
      activeReactionMessageId: null,
    }));
  },

  removeReaction: (messageId: string, _emoji: string) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId) return msg;
        return {
          ...msg,
          reactions: [],
        };
      }),
    }));
  },

  setReplyingTo: (message: Message | null) => {
    set({ replyingTo: message });
  },

  clearReply: () => {
    set({ replyingTo: null });
  },

  setActiveReactionMessageId: (messageId: string | null) => {
    set({ activeReactionMessageId: messageId });
  },

  updateFeedback: (messageId: string, feedbackType: FeedbackType) => {
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              feedbackType,
              dislikeFeedbackReasons:
                feedbackType === "disliked"
                  ? msg.dislikeFeedbackReasons || []
                  : undefined,
            }
          : msg
      ),
    }));
  },

  addDislikeFeedbackReason: (
    messageId: string,
    reason: DislikeFeedbackReason
  ) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId) return msg;
        const reasons = msg.dislikeFeedbackReasons || [];
        if (reasons.includes(reason)) return msg;
        return {
          ...msg,
          dislikeFeedbackReasons: [...reasons, reason],
        };
      }),
    }));
  },

  removeDislikeFeedbackReason: (
    messageId: string,
    reason: DislikeFeedbackReason
  ) => {
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.id !== messageId) return msg;
        return {
          ...msg,
          dislikeFeedbackReasons: (msg.dislikeFeedbackReasons || []).filter(
            (r) => r !== reason
          ),
        };
      }),
    }));
  },

  endSession: () => {
    const endMessage: Message = {
      id: `end-${Date.now()}`,
      sender: "system",
      text: "Your session has ended.",
      timestamp: Date.now(),
      type: "event",
    };

    set((state) => ({
      messages: [...state.messages, endMessage],
      sessionEnded: true,
      showEndModal: true,
    }));
  },

  setShowEndModal: (show: boolean) => {
    set({ showEndModal: show });
  },

  setRating: (rating: number) => {
    set({ rating });
  },

  sendMessage: (text: string) => {
    const { replyingTo } = get();
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: Date.now(),
      type: "text",
      replyTo: replyingTo?.id,
    };

    set((state) => ({
      messages: [...state.messages, newMessage],
      replyingTo: null,
    }));
  },

  clearChat: () => {
    set({
      messages: [{ ...DEFAULT_MESSAGE, timestamp: Date.now() }],
      replyingTo: null,
      activeReactionMessageId: null,
      sessionEnded: false,
      showEndModal: false,
      rating: 0,
    });
  },
}));

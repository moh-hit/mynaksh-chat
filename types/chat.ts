export type MessageType = "event" | "text" | "ai" | "human";

export type SenderType =
  | "system"
  | "user"
  | "ai_astrologer"
  | "human_astrologer";

export type FeedbackType = "liked" | "disliked" | null;

export type DislikeFeedbackReason = "inaccurate" | "too_vague" | "too_long";

export interface Reaction {
  emoji: string;
}

export interface Message {
  id: string;
  sender: SenderType;
  text: string;
  timestamp: number;
  type: MessageType;
  hasFeedback?: boolean;
  feedbackType?: FeedbackType;
  dislikeFeedbackReasons?: DislikeFeedbackReason[];
  replyTo?: string;
  reactions?: Reaction[];
}

export interface ChatState {
  messages: Message[];
  replyingTo: Message | null;
  activeReactionMessageId: string | null;
  sessionEnded: boolean;
  showEndModal: boolean;
  rating: number;
}

export interface ChatActions {
  addReaction: (messageId: string, emoji: string) => void;
  removeReaction: (messageId: string, emoji: string) => void;
  setReplyingTo: (message: Message | null) => void;
  clearReply: () => void;
  setActiveReactionMessageId: (messageId: string | null) => void;
  updateFeedback: (messageId: string, feedbackType: FeedbackType) => void;
  addDislikeFeedbackReason: (
    messageId: string,
    reason: DislikeFeedbackReason
  ) => void;
  removeDislikeFeedbackReason: (
    messageId: string,
    reason: DislikeFeedbackReason
  ) => void;
  endSession: () => void;
  setShowEndModal: (show: boolean) => void;
  setRating: (rating: number) => void;
  sendMessage: (text: string) => void;
  clearChat: () => void;
}

export type ChatStore = ChatState & ChatActions;

export const REACTION_EMOJIS = ["🙏", "✨", "🌙", "❤️", "👍", "😊"] as const;

export const DISLIKE_FEEDBACK_OPTIONS: {
  key: DislikeFeedbackReason;
  label: string;
}[] = [
  { key: "inaccurate", label: "Inaccurate" },
  { key: "too_vague", label: "Too Vague" },
  { key: "too_long", label: "Too Long" },
];

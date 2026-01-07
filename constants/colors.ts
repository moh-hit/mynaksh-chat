/**
 * Centralized color palette for the MyNaksh Chat app
 */

export const Colors = {
  // Primary brand color (Indigo)
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "rgba(99, 102, 241, 0.1)",
  primaryMedium: "rgba(99, 102, 241, 0.15)",

  // Semantic colors
  success: "#10B981",
  successLight: "#D1FAE5",

  error: "#EF4444",
  errorLight: "#FEE2E2",
  errorLighter: "#FECACA",

  warning: "#FCD34D",
  warningLight: "#FEF3C7",

  // Neutral grays
  white: "#FFFFFF",
  black: "#000000",

  background: "#FFFFFF",
  backgroundSecondary: "#F9FAFB",
  backgroundTertiary: "#F3F4F6",

  border: "#E5E7EB",
  borderLight: "#F3F4F6",

  // Text colors
  textPrimary: "#1F2937",
  textSecondary: "#4B5563",
  textTertiary: "#6B7280",
  textQuaternary: "#9CA3AF",
  textInverse: "#FFFFFF",

  // UI element colors
  handleIndicator: "#D1D5DB",
  starEmpty: "#D1D5DB",
  starFilled: "#FCD34D",

  // Shadow color
  shadow: "#000000",

  // Transparent
  transparent: "transparent",
} as const;

export type ColorName = keyof typeof Colors;

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { StyleSheet, View, Text, Pressable, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";

import { useChatStore } from "@/store/chat-store";
import { Colors } from "@/constants/colors";
import { StarRating } from "./StarRating";

export function EndSessionOverlay() {
  const { showEndModal, rating, setRating, setShowEndModal } = useChatStore();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => ["50%"], []);

  useEffect(() => {
    if (showEndModal) {
      bottomSheetRef.current?.expand();
    } else {
      bottomSheetRef.current?.close();
    }
  }, [showEndModal]);

  const handleSheetChanges = useCallback(
    (index: number) => {
      if (index === -1) {
        setShowEndModal(false);
      }
    },
    [setShowEndModal]
  );

  const handleSubmitRating = useCallback(() => {
    Alert.alert(
      "🙏 Thank You!",
      `Your rating of ${rating} star${
        rating !== 1 ? "s" : ""
      } has been recorded. We appreciate your feedback!`,
      [
        {
          text: "OK",
          style: "default",
          onPress: () => {
            bottomSheetRef.current?.close();
          },
        },
      ]
    );
  }, [rating]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.6}
      />
    ),
    []
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      onChange={handleSheetChanges}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handleIndicator}
      backgroundStyle={styles.sheetBackground}
    >
      <BottomSheetView style={styles.contentContainer}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Feather name="star" size={36} color={Colors.warning} />
          </View>
        </View>

        <Text style={styles.title}>Thank You for Your Session</Text>
        <Text style={styles.subtitle}>
          Your consultation with{"\n"}
          <Text style={styles.astrologerName}>Astrologer Vikram</Text>
          {"\n"}has ended
        </Text>

        <View style={styles.ratingSection}>
          <Text style={styles.ratingLabel}>How was your experience?</Text>
          <StarRating rating={rating} onRatingChange={setRating} size={40} />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            rating === 0 && styles.submitButtonDisabled,
            pressed && styles.submitButtonPressed,
          ]}
          onPress={handleSubmitRating}
          disabled={rating === 0}
        >
          <Text
            style={[
              styles.submitButtonText,
              rating === 0 && styles.submitButtonTextDisabled,
            ]}
          >
            Submit Rating
          </Text>
        </Pressable>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handleIndicator: {
    backgroundColor: Colors.handleIndicator,
    width: 40,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    alignItems: "center",
  },
  header: {
    marginBottom: 16,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.warningLight,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Colors.warning,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textTertiary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
  },
  astrologerName: {
    color: Colors.primary,
    fontWeight: "600",
  },
  ratingSection: {
    alignItems: "center",
    marginBottom: 20,
    width: "100%",
  },
  ratingLabel: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: 12,
    fontWeight: "500",
  },
  submitButton: {
    width: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  submitButtonDisabled: {
    backgroundColor: Colors.border,
  },
  submitButtonPressed: {
    backgroundColor: Colors.primaryDark,
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textInverse,
  },
  submitButtonTextDisabled: {
    color: Colors.textQuaternary,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  skipText: {
    fontSize: 14,
    color: Colors.textQuaternary,
  },
});

import React, { useCallback } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { Colors } from '@/constants/colors';

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  size?: number;
}

function Star({
  filled,
  onPress,
  size,
}: {
  filled: boolean;
  onPress: () => void;
  size: number;
}) {
  return (
    <Pressable onPress={onPress} style={styles.starButton}>
      <Feather
        name="star"
        size={size}
        color={filled ? Colors.starFilled : Colors.starEmpty}
      />
    </Pressable>
  );
}

export function StarRating({ rating, onRatingChange, size = 40 }: StarRatingProps) {
  const handleStarPress = useCallback(
    (starIndex: number) => {
      onRatingChange(starIndex);
    },
    [onRatingChange]
  );

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((starIndex) => (
        <Star
          key={starIndex}
          filled={starIndex <= rating}
          onPress={() => handleStarPress(starIndex)}
          size={size}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
});

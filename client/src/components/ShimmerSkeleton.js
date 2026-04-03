import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export default function ShimmerSkeleton({ style, baseColor = '#EDE9F7', pulseColor = '#D1C4E9' }) {
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1, // infinite
      true // reverse
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      backgroundColor: opacity.value > 0.75 ? pulseColor : baseColor,
    };
  });

  return (
    <Animated.View style={[styles.skeleton, style, animatedStyle]} />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
    borderRadius: 8,
  },
});

// src/components/LookAround.jsx

import React from "react";
import { StyleSheet, Image } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, useAnimatedScrollHandler } from "react-native-reanimated";
import { getMotionProfile } from "../motion/motionProfiler";

export default function LookAround({ image, scrollOffset }) {
  const motion = getMotionProfile();
  const parallaxOffset = useSharedValue(0);

  // Use provided scrollOffset or create internal one
  const internalScrollOffset = scrollOffset || useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    const offset = scrollOffset || internalScrollOffset;
    const parallaxIntensity = motion.isLowEnd ? 0.03 : 0.05;
    
    return {
      transform: [
        { translateX: (offset?.value || 0) * parallaxIntensity },
        { scale: 1.03 },
      ],
    };
  });

  if (!image) {
    return null;
  }

  return (
    <Animated.Image
      source={{ uri: image }}
      style={[styles.lookAround, animatedStyle]}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  lookAround: {
    width: "100%",
    height: 200,
    borderRadius: 16,
  },
});


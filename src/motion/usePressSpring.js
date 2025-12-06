// src/motion/usePressSpring.js

import { useSharedValue, withSpring, useAnimatedStyle } from "react-native-reanimated";
import { Platform } from "react-native";
import { useMotion } from "./MotionProvider";
import * as Haptics from "expo-haptics";

export function usePressSpring() {
  const motion = useMotion();
  const { reduceMotion = false, springConfig = { damping: 18, stiffness: 140 } } = motion || {};
  const scale = useSharedValue(1);

  const pressIn = () => {
    if (!reduceMotion) scale.value = withSpring(0.96, springConfig);

    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const pressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { animatedStyle, pressIn, pressOut };
}


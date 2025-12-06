// src/motion/useHoverSpring.js

import { useSharedValue, withSpring, useAnimatedStyle } from "react-native-reanimated";
import { useMotion } from "./MotionProvider";

export function useHoverSpring() {
  const motion = useMotion();
  const { reduceMotion = false, springConfig = { damping: 18, stiffness: 140 } } = motion || {};
  const scale = useSharedValue(1);

  const onHoverIn = () => {
    if (!reduceMotion) scale.value = withSpring(1.04, springConfig);
  };

  const onHoverOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { animatedStyle, onHoverIn, onHoverOut };
}


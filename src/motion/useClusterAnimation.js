// src/motion/useClusterAnimation.js

import { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { getMotionProfile } from "./motionProfiler";

export function useClusterAnimation(count) {
  const motion = getMotionProfile();
  const scale = useSharedValue(1);

  const animateIn = () => {
    scale.value = withSpring(1.4, {
      damping: motion.springDamping,
      stiffness: motion.springStiffness,
    });
  };

  const animateOut = () => {
    scale.value = withSpring(1, {
      damping: motion.springDamping,
      stiffness: motion.springStiffness,
    });
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: count > 9 ? "#FF4D4D" : "#4CAF50",
  }));

  return { animateIn, animateOut, style };
}


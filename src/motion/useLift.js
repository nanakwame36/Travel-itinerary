// src/motion/useLift.js

import { useSharedValue, withSpring, useAnimatedStyle } from "react-native-reanimated";
import { getMotionProfile } from "./motionProfiler";

export function useLift() {
  const motion = getMotionProfile();
  const lift = useSharedValue(1);

  const onPressIn = () => {
    lift.value = withSpring(1.04, {
      damping: motion.springDamping,
      stiffness: motion.springStiffness,
    });
  };

  const onPressOut = () => {
    lift.value = withSpring(1, {
      damping: motion.springDamping - 2,
      stiffness: motion.springStiffness - 40,
    });
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: lift.value }],
  }));

  return { onPressIn, onPressOut, style };
}


// src/motion/usePulseMarker.js

import { useEffect } from "react";
import { useSharedValue, withRepeat, withTiming, useAnimatedStyle } from "react-native-reanimated";
import { getMotionProfile } from "./motionProfiler";

export function usePulseMarker() {
  const motion = getMotionProfile();
  const scale = useSharedValue(1);

  useEffect(() => {
    // Adjust pulse intensity based on device performance
    const maxScale = motion.isLowEnd ? 1.4 : 1.6;
    const duration = motion.isLowEnd ? 1500 : 1200;

    scale.value = withRepeat(
      withTiming(maxScale, { duration }),
      -1,
      true // reverse animation
    );
  }, [motion.isLowEnd]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: 2 - scale.value,
  }));

  return style;
}


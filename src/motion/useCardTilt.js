// src/motion/useCardTilt.js

import { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { getMotionProfile } from "./motionProfiler";

export function useCardTilt() {
  const motion = getMotionProfile();
  const rotateX = useSharedValue(0);
  const rotateY = useSharedValue(0);
  const elevation = useSharedValue(1);

  const onTouchMove = (x, y, width, height) => {
    const dx = (x - width / 2) / (width / 2);
    const dy = (y - height / 2) / (height / 2);

    // Use motion profile to adjust intensity
    const maxTilt = motion.tiltIntensity;
    rotateY.value = withTiming(dx * maxTilt, { duration: 90 });
    rotateX.value = withTiming(-dy * maxTilt, { duration: 90 });
    elevation.value = withTiming(8, { duration: 90 });
  };

  const reset = () => {
    rotateX.value = withTiming(0, { duration: 150 });
    rotateY.value = withTiming(0, { duration: 150 });
    elevation.value = withTiming(1, { duration: 150 });
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${rotateX.value}deg` },
      { rotateY: `${rotateY.value}deg` },
      { scale: 1 + elevation.value * 0.01 },
    ],
  }));

  return { onTouchMove, reset, style };
}


// src/motion/useParallax.js

import { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { useMotion } from "./MotionProvider";

export function useParallax(depth = 0.25) {
  const motion = useMotion();
  const { reduceMotion = false, parallaxStrength = 0.3 } = motion || {};

  const translateY = useSharedValue(0);

  const onScroll = reduceMotion 
    ? undefined 
    : useAnimatedScrollHandler({
        onScroll: (evt) => {
          translateY.value = evt.contentOffset.y * depth * parallaxStrength;
        },
      });

  return { translateY, onScroll };
}


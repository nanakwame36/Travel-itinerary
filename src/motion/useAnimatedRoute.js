// src/motion/useAnimatedRoute.js

import React, { useEffect } from "react";
import { useSharedValue, withTiming, useAnimatedProps } from "react-native-reanimated";
import { getMotionProfile } from "./motionProfiler";

// Note: react-native-svg is already in dependencies
let Svg, Path, AnimatedPath;
try {
  const svgModule = require("react-native-svg");
  Svg = svgModule.default || svgModule.Svg;
  Path = svgModule.Path;
  
  const Animated = require("react-native-reanimated").default;
  AnimatedPath = Animated.createAnimatedComponent(Path);
} catch (error) {
  console.warn("react-native-svg not available:", error.message);
}

export function AnimatedRoute({ path, strokeColor = "dodgerblue", strokeWidth = 4 }) {
  const motion = getMotionProfile();
  const progress = useSharedValue(0);

  useEffect(() => {
    const duration = motion.isLowEnd ? 3000 : 2200;
    progress.value = withTiming(1, { duration });
  }, [path, motion.isLowEnd]);

  // Fallback if SVG not available
  if (!AnimatedPath || !Svg) {
    return null;
  }

  const animatedProps = useAnimatedProps(() => {
    const pathLength = 1000; // Approximate path length
    return {
      strokeDashoffset: (1 - progress.value) * pathLength,
    };
  });

  return (
    <Svg style={{ position: "absolute", width: "100%", height: "100%" }}>
      <AnimatedPath
        animatedProps={animatedProps}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray="1000"
        fill="none"
        d={path}
      />
    </Svg>
  );
}


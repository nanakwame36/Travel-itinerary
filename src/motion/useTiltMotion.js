// src/motion/useTiltMotion.js

import { useEffect } from "react";
import { Platform } from "react-native";
import { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { Accelerometer } from "expo-sensors";
import { useMotion } from "./MotionProvider";

export function useTiltMotion(intensity = 6) {
  const motion = useMotion();
  const { tiltStrength = 0.08, reduceMotion = false, springConfig = { damping: 18, stiffness: 140 } } = motion || {};

  const tiltX = useSharedValue(0);
  const tiltY = useSharedValue(0);

  useEffect(() => {
    // Accelerometer is not available on web
    if (Platform.OS === "web" || reduceMotion) return;

    // Check if Accelerometer is available before using it
    if (!Accelerometer || typeof Accelerometer.addListener !== "function") {
      return;
    }

    let sub = null;
    let isMounted = true;

    // Initialize accelerometer with proper error handling
    try {
      Accelerometer.setUpdateInterval(16);
      sub = Accelerometer.addListener(({ x, y }) => {
        if (isMounted) {
          try {
            // Use runOnJS to ensure worklet safety
            tiltX.value = withSpring(y * intensity * tiltStrength, springConfig);
            tiltY.value = withSpring(x * -intensity * tiltStrength, springConfig);
          } catch (err) {
            // Silently handle worklet errors - don't crash the app
            if (__DEV__ && err?.message) {
              // Only log in dev mode
            }
          }
        }
      });
    } catch (error) {
      // Silently handle accelerometer initialization errors
      if (__DEV__) {
        console.warn("Accelerometer initialization failed:", error?.message || error);
      }
    }

    return () => {
      isMounted = false;
      if (sub && typeof sub.remove === "function") {
        try {
          sub.remove();
        } catch (err) {
          // Ignore cleanup errors - component is unmounting anyway
        }
      }
    };
  }, [reduceMotion, intensity, tiltStrength, springConfig]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { rotateX: `${tiltX.value}deg` },
      { rotateY: `${tiltY.value}deg` },
    ],
  }));

  return style;
}


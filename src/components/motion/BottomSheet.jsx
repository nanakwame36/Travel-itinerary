// src/components/motion/BottomSheet.jsx

import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  useAnimatedGestureHandler,
} from "react-native-reanimated";
import { GestureHandlerRootView, PanGestureHandler } from "react-native-gesture-handler";
import { getMotionProfile } from "../../motion/motionProfiler";

const { height } = Dimensions.get("window");

export default function BottomSheet({
  children,
  initialHeight = 0.45,
  minHeight = 0.2,
  maxHeight = 0.9,
  onClose,
  snapPoints = [0.2, 0.45, 0.9],
}) {
  const motion = getMotionProfile();
  const translateY = useSharedValue(height * initialHeight);
  const isDragging = useSharedValue(false);

  useEffect(() => {
    // Animate in on mount
    translateY.value = withSpring(height * initialHeight, {
      damping: motion.springDamping,
      stiffness: motion.springStiffness,
    });
  }, [initialHeight]);

  const gestureHandler = useAnimatedGestureHandler({
    onStart: () => {
      isDragging.value = true;
    },
    onActive: (event) => {
      const newY = Math.max(
        height * (1 - maxHeight),
        Math.min(height * (1 - minHeight), event.translationY + height * initialHeight)
      );
      translateY.value = newY;
    },
    onEnd: (event) => {
      isDragging.value = false;
      
      // Snap to nearest snap point
      const currentRatio = 1 - (translateY.value / height);
      let nearestSnap = snapPoints[0];
      let minDiff = Math.abs(currentRatio - snapPoints[0]);

      snapPoints.forEach((snap) => {
        const diff = Math.abs(currentRatio - snap);
        if (diff < minDiff) {
          minDiff = diff;
          nearestSnap = snap;
        }
      });

      const targetY = height * (1 - nearestSnap);
      
      // If dragged down significantly, close
      if (event.translationY > 100 && nearestSnap === minHeight && onClose) {
        translateY.value = withSpring(height, {
          damping: motion.springDamping,
          stiffness: motion.springStiffness,
        }, () => {
          runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(targetY, {
          damping: motion.springDamping,
          stiffness: motion.springStiffness,
        });
      }
    },
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureHandlerRootView style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <PanGestureHandler onGestureEvent={gestureHandler}>
        <Animated.View style={[styles.sheet, style]}>
          {/* Drag handle */}
          <View style={styles.handle} />
          {children}
        </Animated.View>
      </PanGestureHandler>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    width: "100%",
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    height: height * 0.6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#ccc",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
});


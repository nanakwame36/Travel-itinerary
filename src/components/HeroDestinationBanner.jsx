import React from "react";
import { StyleSheet } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";
import { useParallax } from "../motion/useParallax";

export default function HeroDestinationBanner({ uri, onScrollHandler }) {
  const { translateY, onScroll } = useParallax(0.4);

  const imageStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(translateY.value, [0, 200], [1, 0.6]),
  }));

  // Expose scroll handler to parent if provided
  React.useEffect(() => {
    if (onScrollHandler) {
      onScrollHandler.current = onScroll;
    }
  }, [onScroll, onScrollHandler]);

  return (
    <>
      <Animated.Image
        source={{ uri }}
        style={[styles.hero, imageStyle]}
      />
      {/* Expose scroll handler to parent */}
      {onScrollHandler && (onScrollHandler.current = onScroll)}
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: "100%",
    height: 280,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
});


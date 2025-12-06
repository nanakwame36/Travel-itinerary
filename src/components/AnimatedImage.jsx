import React from "react";
import { Image, StyleSheet } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";

const AnimatedImageComponent = Animated.createAnimatedComponent(Image);

export default function AnimatedImage({ source, style, ...props }) {
  const fade = useSharedValue(0);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
  }));

  const handleLoad = () => {
    fade.value = withSpring(1);
    if (props.onLoad) {
      props.onLoad();
    }
  };

  return (
    <AnimatedImageComponent
      {...props}
      source={source}
      style={[style, fadeStyle]}
      onLoad={handleLoad}
    />
  );
}



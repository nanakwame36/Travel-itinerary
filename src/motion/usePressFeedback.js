import { useSharedValue, withSpring, useAnimatedStyle } from "react-native-reanimated";

export function usePressFeedback() {
  const scale = useSharedValue(1);

  const pressIn = () => (scale.value = withSpring(0.94));
  const pressOut = () => (scale.value = withSpring(1));

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { pressIn, pressOut, animatedStyle };
}



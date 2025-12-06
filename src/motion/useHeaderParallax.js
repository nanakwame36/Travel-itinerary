import { useSharedValue, useAnimatedScrollHandler } from "react-native-reanimated";

export function useHeaderParallax(multiplier = 0.35) {
  const offset = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      offset.value = e.contentOffset.y * multiplier;
    },
  });

  return { offset, onScroll };
}



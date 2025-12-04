import { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated'

export default function useParallax() {
  const scrollY = useSharedValue(0)

  const onScroll = useAnimatedScrollHandler({
    onScroll: e => {
      scrollY.value = e.contentOffset.y
    },
  })

  return { scrollY, onScroll }
}


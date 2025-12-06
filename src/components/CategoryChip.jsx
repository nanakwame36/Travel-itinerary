import { Pressable, Text } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { usePressSpring } from "../motion/usePressSpring";

export default function CategoryChip({ label, active, onPress }) {
  const { animatedStyle, pressIn, pressOut } = usePressSpring();

  const activeStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      active ? 1 : 0,
      [0, 1],
      ["#F0F0F0", "#4C7DFA"]
    ),
    paddingHorizontal: withSpring(active ? 18 : 14),
    paddingVertical: 8,
    borderRadius: 20,
  }));

  return (
    <Animated.View style={[activeStyle, animatedStyle]}>
      <Pressable
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress}
      >
        <Text style={{ color: active ? "white" : "#333", fontWeight: "600" }}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}



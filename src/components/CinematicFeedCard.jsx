import React, { useRef } from "react";
import { View, Text, Image, StyleSheet, Animated } from "react-native";

export default function CinematicFeedCard({ item }) {
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          transform: [{ scale }],
          opacity,
        },
      ]}
    >
      <Image
        source={{ uri: item.photo }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.overlay}>
        <Text style={styles.title}>{item.location || "Explore the World"}</Text>
        <Text style={styles.sub}>Shot by {item.photographer}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 650,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 28,
    backgroundColor: "#000",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    bottom: 28,
    left: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
  },
  sub: {
    fontSize: 16,
    color: "#eee",
    marginTop: 4,
  },
});


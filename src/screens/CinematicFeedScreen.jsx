import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Platform } from "react-native";
import CinematicFeedCard from "../components/CinematicFeedCard";

const API_BASE_URL = __DEV__ 
  ? (Platform.OS === 'web' ? 'http://localhost:3000' : 'http://10.0.2.2:3000') // Android emulator uses 10.0.2.2
  : 'https://your-production-api.com'; // Update with your production API URL

export default function CinematicFeedScreen() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadFeed() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/discovery/cinematic`);
      const data = await res.json();
      setCards(data.cards || []);
    } catch (err) {
      console.error("[CinematicFeedScreen] Error:", err);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadFeed();
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <FlatList
      data={cards}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CinematicFeedCard item={item} />}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: 30 }}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
});


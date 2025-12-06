import React from "react";
import { View, StyleSheet } from "react-native";
import Animated, { SlideInLeft, SlideOutRight } from "react-native-reanimated";
import SafeText from "./SafeText";

export default function ItineraryDayCard({ day, dayIndex, formatDate, children }) {
  return (
    <Animated.View
      entering={SlideInLeft.springify().mass(0.4)}
      exiting={SlideOutRight.springify().damping(15)}
      style={[
        styles.dayCard,
        dayIndex === 0 && styles.dayCardFirst,
      ]}
    >
      <SafeText style={styles.dayTitle}>
        Day {dayIndex + 1} - {day.date ? formatDate(day.date) : 'Date TBD'}
      </SafeText>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dayCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 16,
    marginBottom: 16,
  },
  dayCardFirst: {
    paddingTop: 0,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
});



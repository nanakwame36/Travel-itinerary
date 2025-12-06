import React from 'react'
import { View, StyleSheet, ScrollView } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { LinearGradient } from 'expo-linear-gradient'

import SafeText from '../components/SafeText'
import useTheme from '../hooks/useTheme'

export default function ActivityDetailsScreen({ route, navigation }) {
  const { theme } = useTheme()
  const { activity } = route.params || {}

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <Animated.View
        entering={FadeIn.duration(250)}
        exiting={FadeOut.duration(180)}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.container}>
          <View style={styles.content}>
            <SafeText style={[styles.title, { color: theme.palette.text }]}>
              {activity?.title || activity?.name || 'Activity Details'}
            </SafeText>
            
            {activity?.description && (
              <SafeText style={[styles.description, { color: theme.palette.textSecondary }]}>
                {activity.description}
              </SafeText>
            )}

            {activity?.location && (
              <View style={styles.section}>
                <SafeText style={[styles.sectionTitle, { color: theme.palette.text }]}>
                  Location
                </SafeText>
                <SafeText style={[styles.sectionText, { color: theme.palette.textSecondary }]}>
                  {typeof activity.location === 'string'
                    ? activity.location
                    : activity.location.address || activity.location.name || 'Location'}
                </SafeText>
              </View>
            )}

            {activity?.start_time && (
              <View style={styles.section}>
                <SafeText style={[styles.sectionTitle, { color: theme.palette.text }]}>
                  Time
                </SafeText>
                <SafeText style={[styles.sectionText, { color: theme.palette.textSecondary }]}>
                  {activity.start_time}
                </SafeText>
              </View>
            )}
          </View>
        </ScrollView>
      </Animated.View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
  },
})



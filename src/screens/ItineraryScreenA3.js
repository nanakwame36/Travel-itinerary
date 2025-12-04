import React, { useState, useMemo } from 'react'
import { View, ScrollView, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { TouchableOpacity } from 'react-native'

import ItineraryDaySelector from '../components/ItineraryDaySelector'
import Timeline from '../components/Timeline'
import ActivityCardA3 from '../components/ActivityCardA3'
import SafeText from '../components/SafeText'
import useTheme from '../hooks/useTheme'
import { useAdaptiveSignals } from '../hooks/useAdaptiveSignals'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

export default function ItineraryScreenA3({ route, navigation }) {
  const { theme } = useTheme()
  const {
    trip: initialTrip,
    itinerary: prebuiltItinerary,
    isPrebuilt,
  } = route.params || {}

  const trip = initialTrip || prebuiltItinerary
  const tripId = trip?.id

  // Get adaptive signals
  const { signals } = useAdaptiveSignals(tripId)

  // Extract activities and group by day
  const extractActivities = () => {
    // Check for AI-generated itinerary structure
    if (trip?.itinerary_data?.itinerary && Array.isArray(trip.itinerary_data.itinerary)) {
      return trip.itinerary_data.itinerary.map(day => ({
        date: day.date,
        activities: day.activities || [],
      }))
    }

    // Fallback: group flat activities by date
    const activities = trip?.activities || prebuiltItinerary?.activities || []
    const grouped = {}
    activities.forEach(activity => {
      const date = activity.activity_date || activity.date || trip?.start_date
      if (!grouped[date]) {
        grouped[date] = []
      }
      grouped[date].push(activity)
    })

    return Object.keys(grouped)
      .sort()
      .map(date => ({
        date,
        activities: grouped[date],
      }))
  }

  const daysData = extractActivities()
  const [currentDayIndex, setCurrentDayIndex] = useState(0)

  const currentDay = daysData[currentDayIndex] || { activities: [] }

  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).replace(/\./g, '') // Remove periods
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.palette.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.palette.card, borderBottomColor: theme.palette.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.palette.text} />
        </TouchableOpacity>
        <SafeText style={[styles.headerTitle, { color: theme.palette.text }]}>Itinerary</SafeText>
        <View style={styles.placeholder} />
      </View>

      {/* Trip Info */}
      <View style={[styles.tripHeader, { backgroundColor: theme.palette.card, borderBottomColor: theme.palette.border }]}>
        <SafeText style={[styles.tripName, { color: theme.palette.text }]}>
          {trip?.title || prebuiltItinerary?.title}
        </SafeText>
        <View style={styles.locationRow}>
          <Ionicons name="location" size={16} color={theme.palette.primary} />
          <SafeText style={[styles.destination, { color: theme.palette.textSecondary }]}>
            {trip?.destination || prebuiltItinerary?.destination}
          </SafeText>
        </View>
      </View>

      {/* Day Selector */}
      {daysData.length > 1 && (
        <ItineraryDaySelector
          days={daysData}
          currentDay={currentDayIndex}
          onSelect={setCurrentDayIndex}
        />
      )}

      {/* Timeline and Activities */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.timelineContainer}>
          <Timeline />
          <View style={styles.activitiesContainer}>
            {/* Day Header */}
            <View style={styles.dayHeader}>
              <SafeText style={[styles.dayDate, { color: theme.palette.text }]}>
                {formatDate(currentDay.date)}
              </SafeText>
            </View>

            {/* Activities */}
            {currentDay.activities && currentDay.activities.length > 0 ? (
              currentDay.activities
                .sort((a, b) => {
                  const timeA = a.start_time || a.startTime || a.time || '00:00'
                  const timeB = b.start_time || b.startTime || b.time || '00:00'
                  return timeA.localeCompare(timeB)
                })
                .map((activity, idx) => (
                  <ActivityCardA3 key={activity.id || idx} activity={activity} signals={signals} />
                ))
            ) : (
              <View style={styles.emptyState}>
                <SafeText style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No activities scheduled for this day
                </SafeText>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: spacing.md,
  },
  headerTitle: {
    ...typography.h2,
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  tripHeader: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  tripName: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destination: {
    ...typography.body,
    marginLeft: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  timelineContainer: {
    position: 'relative',
    paddingTop: spacing.md,
  },
  activitiesContainer: {
    paddingBottom: spacing.xxl,
  },
  dayHeader: {
    paddingLeft: spacing.xl + spacing.md,
    paddingRight: spacing.md,
    marginBottom: spacing.md,
  },
  dayDate: {
    ...typography.h2,
  },
  emptyState: {
    paddingLeft: spacing.xl + spacing.md,
    paddingRight: spacing.md,
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
  },
})


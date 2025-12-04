import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native'

import ActivityItem from '../components/ActivityItem'
import SafeText from '../components/SafeText'
import useTheme from '../hooks/useTheme'
import { tripAPI, activityAPI } from '../utils/api'

export default function TripDetailScreen({ route, navigation }) {
  const { theme } = useTheme()
  const { trip: initialTrip } = route.params
  const [trip, setTrip] = useState(initialTrip)

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      try {
        const updatedTrip = await tripAPI.getById(trip._id)
        if (updatedTrip) {
          setTrip(updatedTrip)
        }
      } catch (error) {
        console.error('Error loading trip:', error)
      }
    })
    return unsubscribe
  }, [navigation, trip._id])

  const formatDate = dateString => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).replace(/\./g, '') // Remove periods
  }

  const calculateDays = (start, end) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate - startDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays + 1
  }

  const handleDeleteActivity = async activityId => {
    try {
      await activityAPI.delete(trip._id, activityId)
      const updatedTrip = await tripAPI.getById(trip._id)
      if (updatedTrip) {
        setTrip(updatedTrip)
      }
    } catch (error) {
      console.error('Error deleting activity:', error)
      Alert.alert('Error', 'Failed to delete activity. Please try again.')
    }
  }

  const sortedActivities = [...(trip.activities || [])].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
    const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
    return dateA - dateB
  })

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { flex: 1, padding: 16 }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <SafeText style={styles.tripName}>{trip.name}</SafeText>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={20} color="#4A90E2" />
            <SafeText style={styles.destination}>{trip.destination}</SafeText>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar" size={16} color="#666" />
            <SafeText style={styles.dates}>
              {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
            </SafeText>
            <SafeText style={styles.days}>
              ({calculateDays(trip.startDate, trip.endDate)} days)
            </SafeText>
          </View>
        </View>
      </View>

      {trip.notes ? (
        <View style={styles.notesSection}>
          <SafeText style={styles.sectionTitle}>Notes</SafeText>
          <SafeText style={styles.notesText}>{trip.notes}</SafeText>
        </View>
      ) : null}

      <View style={styles.activitiesSection}>
        <View style={styles.sectionHeader}>
          <SafeText style={styles.sectionTitle}>Itinerary</SafeText>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddActivity', { tripId: trip._id })}
          >
            <Ionicons name="add-circle" size={24} color="#4A90E2" />
            <SafeText style={styles.addButtonText}>Add Activity</SafeText>
          </TouchableOpacity>
        </View>

        {sortedActivities.length === 0 ? (
          <View style={styles.emptyActivities}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <SafeText style={styles.emptyText}>No activities yet</SafeText>
            <SafeText style={styles.emptySubtext}>
              Tap &quot;Add Activity&quot; to start planning
            </SafeText>
          </View>
        ) : (
          <View style={styles.activitiesList}>
            {sortedActivities.map((activity, index) => (
              <ActivityItem
                key={activity._id || activity.id}
                activity={activity}
                onDelete={() => handleDeleteActivity(activity._id || activity.id)}
              />
            ))}
          </View>
        )}
      </View>
      </ScrollView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    alignItems: 'flex-start',
  },
  tripName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  destination: {
    fontSize: 18,
    color: '#4A90E2',
    marginLeft: 6,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  dates: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  days: {
    fontSize: 14,
    color: '#999',
    marginLeft: 8,
  },
  notesSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  notesText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  activitiesSection: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
  },
  activitiesList: {
    gap: 12,
  },
  emptyActivities: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
})

import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, StyleSheet, TouchableOpacity } from 'react-native'

import ActivityAlertBadge from './ActivityAlertBadge'
import SafeText from './SafeText'

export default function ActivityItem({ activity, onDelete, signals = [] }) {
  const formatDate = dateString => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).replace(/\./g, '') // Remove periods
  }

  const formatTime = timeString => {
    if (!timeString) return ''
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  return (
    <View style={styles.container}>
      <View style={styles.timeColumn}>
        <SafeText style={styles.dateText}>
          {formatDate(activity.date || activity.activity_date)}
        </SafeText>
        {(activity.time || activity.start_time || activity.startTime) && (
          <SafeText style={styles.timeText}>
            {formatTime(activity.time || activity.start_time || activity.startTime)}
          </SafeText>
        )}
      </View>
      <View style={styles.contentColumn}>
        <View style={styles.header}>
          <SafeText style={styles.title}>{activity.title || activity.name}</SafeText>
          <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
            <Ionicons name="close-circle" size={20} color="#ff4444" />
          </TouchableOpacity>
        </View>
        {activity.location && (
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="#666" />
            <SafeText style={styles.location}>
              {typeof activity.location === 'string'
                ? activity.location
                : activity.location.address || 
                  activity.location.name || 
                  activity.location.location_name ||
                  (activity.location.lat && activity.location.lon 
                    ? `${activity.location.lat.toFixed(4)}, ${activity.location.lon.toFixed(4)}`
                    : 'Location')}
            </SafeText>
          </View>
        )}
        {activity.description && (
          <SafeText style={styles.description}>{activity.description}</SafeText>
        )}
        {/* Activity Alert Badges */}
        {signals.length > 0 && (
          <View style={styles.badgesContainer}>
            {signals.map((signal, index) => (
              <ActivityAlertBadge
                key={signal.id || index}
                signal={signal}
                activityId={activity.id || activity._id || activity.title}
              />
            ))}
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  timeColumn: {
    width: 80,
    marginRight: 16,
    alignItems: 'flex-start',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  contentColumn: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    padding: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
})

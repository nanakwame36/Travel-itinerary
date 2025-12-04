import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, Text, StyleSheet, Platform } from 'react-native'

const isWeb = Platform.OS === 'web'

const StatCard = ({ icon, label, value, color }) => (
  <View style={[styles.statCard, isWeb && styles.statCardWeb]}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
)

export default function DashboardStats({ trips }) {
  const totalTrips = trips.length
  const totalActivities = trips.reduce(
    (sum, trip) => sum + (trip.activities?.length || 0),
    0
  )

  const upcomingTrips = trips.filter(trip => {
    const startDate = new Date(trip.startDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return startDate >= today
  }).length

  return (
    <View style={[styles.container, isWeb && styles.containerWeb]}>
      <StatCard icon="airplane" label="Total Trips" value={totalTrips} color="#4A90E2" />
      <StatCard icon="calendar" label="Upcoming" value={upcomingTrips} color="#50C878" />
      <StatCard icon="list" label="Activities" value={totalActivities} color="#FF6B6B" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
  },
  containerWeb: {
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginHorizontal: 6,
  },
  statCardWeb: {
    maxWidth: 300,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
})

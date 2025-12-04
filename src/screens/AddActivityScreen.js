import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native'

import { getTripById } from '../api/trips'
import AppHeader from '../components/AppHeader'
import Calendar from '../components/Calendar'
import SafeText from '../components/SafeText'
import TimePicker from '../components/TimePicker'
import { supabase } from '../services/supabaseClient'
import useTheme from '../hooks/useTheme'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

export default function AddActivityScreen({ route, navigation }) {
  const { theme } = useTheme()
  const { tripId } = route.params
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [trip, setTrip] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Fetch trip details to get destination
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const tripData = await getTripById(tripId)
        setTrip(tripData)
        // Pre-fill location with trip destination
        if (tripData?.destination && !location) {
          setLocation(tripData.destination)
        }
      } catch (error) {
        console.error('Error fetching trip:', error)
      } finally {
        setLoading(false)
      }
    }

    if (tripId) {
      fetchTrip()
    }
  }, [tripId])

  const handleSave = async () => {
    // Only date is required now (title is optional)
    if (!date.trim()) {
      Alert.alert('Error', 'Please select a date for the activity')
      return
    }

    setSaving(true)
    try {
      // Save activity to Supabase activities table
      const { data, error } = await supabase
        .from('activities')
        .insert({
          trip_id: tripId,
          title: title.trim() || 'Activity', // Default title if empty
          description: description.trim() || null,
          activity_date: date,
          start_time: time.trim() || null,
          location_name: location.trim() || trip?.destination || null,
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      // Also update itinerary_data if it exists to include this activity
      if (trip?.itinerary_data?.itinerary) {
        const itineraryData = { ...trip.itinerary_data }
        const activityDate = date

        // Find or create day for this date
        let day = itineraryData.itinerary.find(d => d.date === activityDate)
        if (!day) {
          day = {
            date: activityDate,
            activities: [],
          }
          itineraryData.itinerary.push(day)
          itineraryData.itinerary.sort((a, b) => new Date(a.date) - new Date(b.date))
        }

        // Add activity to the day
        day.activities.push({
          id: data.id,
          name: title.trim() || 'Activity',
          description: description.trim() || null,
          startTime: time.trim() || null,
          category: 'custom',
          location: location.trim() || trip?.destination || null,
        })

        // Update trip's itinerary_data
        await supabase
          .from('trips')
          .update({ itinerary_data: itineraryData })
          .eq('id', tripId)
      }

      navigation.goBack()
    } catch (error) {
      console.error('Error creating activity:', error)
      Alert.alert(
        'Error',
        error.message || 'Failed to create activity. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
        <View style={[styles.container, { flex: 1, padding: 16 }]}>
          {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.palette.primary} />
            <SafeText style={styles.loadingText}>Loading trip details...</SafeText>
          </View>
        </View>
      </LinearGradient>
    )
  }

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
        {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
        <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          {/* Activity Title - Optional */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={colors.primary}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Activity Title (optional)"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={title}
                onChangeText={setTitle}
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Date - Calendar Visible */}
          <View style={styles.inputGroup}>
            <SafeText style={styles.sectionLabel}>Date *</SafeText>
            <View style={styles.calendarContainer}>
              <Calendar
                value={date}
                onChange={setDate}
                mode="single"
                minDate={trip?.start_date || new Date().toISOString().split('T')[0]}
                maxDate={trip?.end_date || null}
                showHeader={true}
                showTodayButton={true}
                compact={false} // Calendar is always visible
                placeholder="Select date"
              />
            </View>
          </View>

          {/* Time - Time Picker */}
          <View style={styles.inputGroup}>
            <SafeText style={styles.sectionLabel}>Time (optional)</SafeText>
            <TimePicker value={time} onChange={setTime} />
          </View>

          {/* Location - Connected to Trip Destination, Optional */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="location-outline"
                size={20}
                color={colors.primary}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder={
                  trip?.destination
                    ? `${trip.destination} (or enter custom location)`
                    : 'Location (optional)'
                }
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={location}
                onChangeText={setLocation}
                returnKeyType="next"
              />
              {trip?.destination && (
                <TouchableOpacity
                  onPress={() => setLocation(trip.destination)}
                  style={styles.useDestinationButton}
                  {...(Platform.OS === 'web'
                    ? { 'data-button': 'true', className: 'clickable' }
                    : {})}
                >
                  <Ionicons name="refresh-outline" size={16} color={colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="document-outline"
                size={20}
                color={colors.primary}
                style={styles.icon}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add details about this activity... (optional)"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Save Button - Matching Explore Page Style */}
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.9}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButtonGradient}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                  <SafeText style={styles.saveButtonText}>Add Activity</SafeText>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
        </ScrollView>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Platform.OS !== 'web' ? 100 : spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 16,
  },
  form: {
    padding: Platform.OS === 'web' ? spacing.xl : spacing.lg,
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.h3,
    color: '#FFFFFF',
    marginBottom: spacing.md,
    fontSize: 18,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    ...shadows.sm,
  },
  icon: {
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 16,
    padding: 0,
    margin: 0,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  useDestinationButton: {
    padding: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  calendarContainer: {
    backgroundColor: '#0A0A0A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: spacing.md,
    ...shadows.sm,
  },
  saveButton: {
    borderRadius: borderRadius.lg,
    marginTop: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  saveButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
})

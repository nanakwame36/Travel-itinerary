import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Text,
} from 'react-native'
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated'

import { checkTrip, createTestSignals } from '../api/adaptive'
import ActivityItem from '../components/ActivityItem'
import CalendarView from '../components/CalendarView'
import AlertsModal from '../components/modals/AlertsModal'
import AlternativesModal from '../components/modals/AlternativesModal'
import ChangesPreviewModal from '../components/modals/ChangesPreviewModal'
import OptimizeTodayButton from '../components/OptimizeTodayButton'
import SafeEmoji from '../components/SafeEmoji'
import SafeText from '../components/SafeText'
import SmartAlertsBar from '../components/SmartAlertsBar'
import ItineraryDayCard from '../components/ItineraryDayCard'
import { useAuth } from '../context/AuthContext'
import { useAdaptiveSignals } from '../hooks/useAdaptiveSignals'
import { useTrips } from '../hooks/useTrips'
import useTheme from '../hooks/useTheme'
import MotionProvider from '../providers/MotionProvider'
import { useParallax } from '../motion/useParallax'
import { colors, shadows } from '../utils/typography'

export default function ItineraryScreen({ route, navigation }) {
  const { user } = useAuth()
  const { theme } = useTheme()
  const {
    trip: initialTrip,
    itinerary: prebuiltItinerary,
    isPrebuilt,
  } = route.params || {}
  const { updateTrip } = useTrips(user?.id)
  const [trip, setTrip] = useState(initialTrip || prebuiltItinerary)
  
  // Safety check: ensure theme and gradient exist
  const gradientColors = theme?.gradient || ['#1A1A1D', '#1A1A1D']
  const [selectedDate, setSelectedDate] = useState(null)
  const [showAlertsModal, setShowAlertsModal] = useState(false)
  const [showChangesModal, setShowChangesModal] = useState(false)
  const [showAlternativesModal, setShowAlternativesModal] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [optimizationResult, setOptimizationResult] = useState(null)
  const [showOptimizationAlert, setShowOptimizationAlert] = useState(false)
  const [optimizationAlertMessage, setOptimizationAlertMessage] = useState('')
  const [optimizationAlertTitle, setOptimizationAlertTitle] = useState('Optimization')
  const [isGeneratingSignals, setIsGeneratingSignals] = useState(false)

  // Get trip ID for adaptive signals
  const tripId = trip?.id || initialTrip?.id
  const { signals, refresh: refreshSignals } = useAdaptiveSignals(tripId)

  useEffect(() => {
    if (initialTrip) {
      setTrip(initialTrip)
    }
  }, [initialTrip])

  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).replace(/\./g, '') // Remove periods
  }

  const calculateDays = (start, end) => {
    if (!start || !end) return 0
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate - startDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays + 1
  }

  // Extract activities from itinerary_data structure (AI-generated) or flat activities array
  const extractActivities = () => {
    // Check for AI-generated itinerary structure (itinerary_data.itinerary)
    if (trip?.itinerary_data?.itinerary && Array.isArray(trip.itinerary_data.itinerary)) {
      const allActivities = []
      trip.itinerary_data.itinerary.forEach(day => {
        if (day.activities && Array.isArray(day.activities)) {
          day.activities.forEach(activity => {
            allActivities.push({
              ...activity,
              date: day.date,
              activity_date: day.date,
              start_time: activity.startTime || activity.start_time,
              end_time: activity.endTime || activity.end_time,
              time: activity.startTime || activity.start_time,
              title: activity.name || activity.title,
              location:
                activity.location?.address ||
                activity.location ||
                activity.location_address,
            })
          })
        }
      })
      return allActivities
    }

    // Fallback to flat activities array or prebuilt itinerary
    return trip?.activities || prebuiltItinerary?.activities || []
  }

  const activities = extractActivities()
  const sortedActivities = [...activities].sort((a, b) => {
    const dateA = new Date(
      `${a.activity_date || a.date}T${a.start_time || a.time || '00:00'}`
    )
    const dateB = new Date(
      `${b.activity_date || b.date}T${b.start_time || b.time || '00:00'}`
    )
    return dateA - dateB
  })

  // Extract itinerary structure for mood engine
  const itineraryData = trip?.itinerary_data?.itinerary || 
    (trip?.activities ? [{ activities: trip.activities }] : [])
  
  // A13 Part 2: Animated header with parallax
  const { translateY, onScroll } = useParallax(0.25)
  
  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.value,
      [0, 80],
      [1, 0],
    ),
    transform: [{ translateY: translateY.value * 0.4 }],
  }))

  return (
    <MotionProvider signals={signals || []} itinerary={itineraryData}>
      <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
        <Animated.ScrollView 
          style={[styles.container, { backgroundColor: 'transparent' }]}
          onScroll={onScroll}
          scrollEventThrottle={16}
        >
      <Animated.View style={[styles.header, { backgroundColor: theme.palette.card, borderBottomColor: theme.palette.border }, headerStyle]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.palette.text} />
        </TouchableOpacity>
        <SafeText style={[styles.headerTitle, { color: theme.palette.text }]}>Itinerary</SafeText>
        <View style={styles.placeholder} />
      </Animated.View>

      <View style={styles.content}>
        {/* Smart Alerts Bar */}
        {tripId && !isPrebuilt && (
          <SmartAlertsBar
            tripId={tripId}
            onPress={() => {
              console.log('[ItineraryScreen] Opening alerts modal, current state:', showAlertsModal)
              console.log('[ItineraryScreen] Current signals:', signals?.length || 0, signals)
              console.log('[ItineraryScreen] TripId:', tripId)
              // Refresh signals when opening modal
              refreshSignals()
              setShowAlertsModal(true)
              console.log('[ItineraryScreen] Set showAlertsModal to true')
            }}
          />
        )}

        <View style={[styles.tripHeader, { backgroundColor: theme.palette.card, borderColor: theme.palette.border }]}>
          <SafeText style={[styles.tripName, { color: theme.palette.text }]}>
            {trip?.title || prebuiltItinerary?.title}
          </SafeText>
          <View style={styles.locationRow}>
            <Ionicons name="location" size={20} color={theme.palette.primary} />
            <SafeText style={[styles.destination, { color: theme.palette.primary }]}>
              {trip?.destination || prebuiltItinerary?.destination}
            </SafeText>
          </View>
          {trip?.start_date && trip?.end_date && (
            <View style={styles.dateRow}>
              <Ionicons name="calendar" size={16} color={theme.palette.textSecondary} />
              <SafeText style={[styles.dates, { color: theme.palette.textSecondary }]}>
                {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
              </SafeText>
              <SafeText style={[styles.days, { color: theme.palette.textSecondary }]}>
                ({calculateDays(trip.start_date, trip.end_date)} days)
              </SafeText>
            </View>
          )}
          {prebuiltItinerary?.duration_days && (
            <SafeText style={styles.duration}>
              {prebuiltItinerary.duration_days} days
            </SafeText>
          )}
        </View>

        {trip?.description && (
          <View style={[styles.notesSection, { backgroundColor: theme.palette.card }]}>
            <SafeText style={[styles.notesText, { color: theme.palette.textSecondary }]}>{trip.description}</SafeText>
          </View>
        )}

        {/* AI-generated Itinerary Section */}
        {trip?.itinerary_data?.itinerary && trip.itinerary_data.itinerary.length > 0 && (
          <View style={styles.itinerarySection}>
            <SafeText style={styles.sectionTitle}>AI-generated itinerary</SafeText>
            <View style={styles.itineraryContainer}>
              {trip.itinerary_data.itinerary.map((day, dayIndex) => (
                <ItineraryDayCard
                  key={dayIndex}
                  day={day}
                  dayIndex={dayIndex}
                  formatDate={formatDate}
                >
                  {day.activities && day.activities.length > 0 ? (
                    <View style={styles.dayActivities}>
                      {day.activities.map((activity, actIndex) => (
                        <View key={actIndex} style={styles.dayActivityItem}>
                          <View style={styles.activityTimeBadge}>
                            <SafeText style={styles.activityTimeText}>
                              {activity.startTime || 'TBD'}
                            </SafeText>
                          </View>
                          <View style={styles.activityDetails}>
                            <SafeText style={styles.activityName}>
                              {activity.name || activity.title || 'Activity'}
                            </SafeText>
                            {activity.description && (
                              <SafeText
                                style={styles.activityDescription}
                                numberOfLines={2}
                              >
                                {activity.description}
                              </SafeText>
                            )}
                            {activity.location && (
                              <View style={styles.activityLocation}>
                                <Ionicons name="location" size={12} color="#666" />
                                <SafeText style={styles.activityLocationText}>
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
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <SafeText style={styles.noActivitiesText}>
                      No activities scheduled
                    </SafeText>
                  )}
                </ItineraryDayCard>
              ))}
            </View>
          </View>
        )}

        {/* Test: Generate Signals Button (for testing) */}
        {tripId && !isPrebuilt && (
          <TouchableOpacity
            style={[styles.testButton, isGeneratingSignals && styles.testButtonDisabled]}
            onPress={async () => {
              if (isGeneratingSignals) return
              setIsGeneratingSignals(true)
              try {
                // First try to run monitors (real signals)
                const checkResult = await checkTrip(tripId)
                console.log('[ItineraryScreen] Check trip result:', checkResult)
                const signalCount = checkResult.signals?.length || 0

                let result, message
                if (signalCount === 0) {
                  // If no real signals, create test signals
                  console.log(
                    '[ItineraryScreen] No real signals found, creating test signals'
                  )
                  result = await createTestSignals(tripId)
                  message = `Created ${result.signals?.length || 0} test signal(s). Now click "Optimize Today" to see the optimization!`
                } else {
                  result = checkResult
                  message = `Created ${signalCount} signal(s). Now click "Optimize Today" to see the optimization!`
                }

                setOptimizationAlertTitle('Test Signals Generated')
                setOptimizationAlertMessage(message)
                setShowOptimizationAlert(true)
                refreshSignals()
              } catch (error) {
                console.error('[ItineraryScreen] Error generating test signals:', error)
                setOptimizationAlertTitle('Error')
                setOptimizationAlertMessage(
                  error.message || 'Failed to generate test signals'
                )
                setShowOptimizationAlert(true)
              } finally {
                setIsGeneratingSignals(false)
              }
            }}
            disabled={isGeneratingSignals}
          >
            <SafeText style={styles.testButtonText}>
              {isGeneratingSignals ? (
                'Generating Signals...'
              ) : (
                <>
                  <SafeEmoji emoji="🧪" /> Generate Test Signals
                </>
              )}
            </SafeText>
          </TouchableOpacity>
        )}

        {/* Optimize Today Button */}
        {tripId && !isPrebuilt && (
          <OptimizeTodayButton
            tripId={tripId}
            onOptimizeComplete={result => {
              console.log('[ItineraryScreen] Optimization complete, result:', result)
              console.log(
                '[ItineraryScreen] Full result.itinerary structure:',
                JSON.stringify(result?.itinerary, null, 2)
              )

              // Check if there are signals applied
              const signalsApplied = result?.signalsApplied || 0
              const hasNoSignalsMessage = result?.message
                ?.toLowerCase()
                .includes('no active signals')

              // Handle case when no signals exist - show alert immediately
              if (hasNoSignalsMessage || (signalsApplied === 0 && !result?.itinerary)) {
                console.log('[ItineraryScreen] No signals detected, showing alert', {
                  hasNoSignalsMessage,
                  signalsApplied,
                  hasItinerary: !!result?.itinerary,
                  platform: Platform.OS,
                })

                // Show alert - use window.alert on web for better visibility
                const message =
                  result?.message ||
                  'No active signals to optimize. Your itinerary is already optimal!'

                // Show custom modal alert only (no browser/native alerts)
                console.log('[ItineraryScreen] Showing optimization alert modal')
                setOptimizationAlertTitle('Optimization')
                setOptimizationAlertMessage(message)
                setShowOptimizationAlert(true)

                refreshSignals()
                return
              }

              // Handle both success and failure cases
              if (result && result.itinerary) {
                // Capture the "before" state BEFORE updating the trip
                const beforeItinerary = trip?.itinerary_data || { itinerary: [] }
                const newItinerary = result.itinerary || { itinerary: [] }
                const hasChanges =
                  JSON.stringify(beforeItinerary) !== JSON.stringify(newItinerary)

                console.log('[ItineraryScreen] Has changes:', hasChanges, {
                  currentItineraryDays: beforeItinerary?.itinerary?.length || 0,
                  newItineraryDays: newItinerary?.itinerary?.length || 0,
                  signalsApplied,
                  currentItinerary: JSON.stringify(beforeItinerary, null, 2),
                  newItinerary: JSON.stringify(newItinerary, null, 2),
                })

                // Show preview modal if optimization was successful and signals were applied
                // Even if the structure is the same, the content might have changed (notes, times, etc.)
                if (result.success && signalsApplied > 0) {
                  // Always show preview when signals were applied
                  console.log('[ItineraryScreen] Showing preview modal with', {
                    signalsApplied,
                    hasItinerary: !!result.itinerary,
                    itineraryDays: result.itinerary?.itinerary?.length || 0,
                  })
                  // Store the before state in the result so the modal can use it
                  setOptimizationResult({
                    ...result,
                    beforeItinerary: beforeItinerary,
                  })
                  setShowChangesModal(true)
                } else {
                  // Show custom modal that no changes were needed
                  setOptimizationAlertTitle('Optimization Complete')
                  setOptimizationAlertMessage(
                    result.message ||
                      'Your itinerary is already optimized! No changes needed.'
                  )
                  setShowOptimizationAlert(true)

                  // Update trip data even if no modal is shown
                  if (result.itinerary) {
                    setTrip(prev => ({
                      ...prev,
                      itinerary_data: result.itinerary,
                    }))
                  }
                }
              } else {
                // No signals or optimization returned no itinerary
                setOptimizationAlertTitle('Optimization')
                setOptimizationAlertMessage(
                  result?.message ||
                    'No active signals to optimize. Your itinerary is already optimal!'
                )
                setShowOptimizationAlert(true)
              }

              refreshSignals()
            }}
          />
        )}

        {/* Calendar View */}
        {trip?.start_date && trip?.end_date && (
          <View style={styles.calendarSection}>
            <SafeText style={styles.sectionTitle}>Trip Calendar</SafeText>
            <CalendarView
              startDate={trip.start_date}
              endDate={trip.end_date}
              activities={sortedActivities}
              onDateSelect={setSelectedDate}
              selectedDate={selectedDate}
            />
          </View>
        )}

        <View style={styles.activitiesSection}>
          <View style={styles.sectionHeader}>
            <SafeText style={styles.sectionTitle}>Activities</SafeText>
            {!isPrebuilt && (
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddActivity', { tripId: trip?.id })}
              >
                <Ionicons name="add-circle" size={24} color="#4A90E2" />
                <SafeText style={styles.addButtonText}>Add Activity</SafeText>
              </TouchableOpacity>
            )}
          </View>

          {sortedActivities.length === 0 ? (
            <View style={styles.emptyActivities}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <SafeText style={styles.emptyText}>No activities yet</SafeText>
              <SafeText style={styles.emptySubtext}>
                {isPrebuilt
                  ? 'This is a prebuilt itinerary template'
                  : 'Tap "Add Activity" to start planning'}
              </SafeText>
            </View>
          ) : (
            <View style={styles.activitiesList}>
              {sortedActivities.map((activity, index) => {
                // Find signals that affect this activity
                const activitySignals = signals.filter(signal => {
                  const affected = signal.suggested_changes?.affectedActivities || []
                  return affected.some(
                    a =>
                      a.activityId === (activity.id || activity._id) ||
                      (a.activityName && activity.title?.includes?.(a.activityName))
                  )
                })

                return (
                  <ActivityItem
                    key={activity.id || activity._id || index}
                    activity={activity}
                    signals={activitySignals}
                    onDelete={
                      !isPrebuilt
                        ? () => {
                            // TODO: Handle delete
                          }
                        : null
                    }
                  />
                )
              })}
            </View>
          )}
        </View>
      </View>

      {/* Alerts Modal */}
      {tripId && !isPrebuilt && (
        <>
          <AlertsModal
            visible={showAlertsModal}
            onClose={() => setShowAlertsModal(false)}
            signals={signals}
            tripId={tripId}
            onSignalApplied={() => {
              // Refresh signals after any action (including test signal creation)
              setTimeout(() => {
                refreshSignals()
              }, 1000) // Give backend time to process
              // Refresh trip data
              if (initialTrip?.id) {
                // You might want to refetch trip data here
              }
            }}
            onSignalDismissed={() => {
              refreshSignals()
            }}
            onShowAlternatives={signal => {
              console.log('[ItineraryScreen] onShowAlternatives called with signal:', signal)
              // Close alerts modal first
              setShowAlertsModal(false)
              // Small delay to ensure smooth transition
              setTimeout(() => {
                setSelectedAlert(signal)
                setShowAlternativesModal(true)
                console.log('[ItineraryScreen] Alternatives modal opened')
              }, 100)
            }}
          />
          <AlternativesModal
            visible={showAlternativesModal}
            onClose={() => {
              setShowAlternativesModal(false)
              setSelectedAlert(null)
            }}
            alert={selectedAlert}
            trip={trip}
            onApplied={() => {
              refreshSignals()
              // Refresh trip data
              if (initialTrip?.id) {
                // You might want to refetch trip data here
              }
            }}
          />
        </>
      )}

      {/* Changes Preview Modal */}
      {tripId && !isPrebuilt && optimizationResult && (
        <ChangesPreviewModal
          visible={showChangesModal}
          onClose={() => {
            setShowChangesModal(false)
            setOptimizationResult(null)
          }}
          beforeItinerary={optimizationResult.beforeItinerary || trip?.itinerary_data}
          afterItinerary={optimizationResult.itinerary}
          onConfirm={() => {
            // Changes are already applied by the optimize endpoint
            // Update trip data to reflect the optimized itinerary
            if (optimizationResult?.itinerary) {
              setTrip(prev => ({
                ...prev,
                itinerary_data: optimizationResult.itinerary,
              }))
            }
            setShowChangesModal(false)
            setOptimizationResult(null)
            refreshSignals()
          }}
        />
      )}

      {/* Optimization Alert Modal */}
      {showOptimizationAlert && (
        <View style={styles.alertOverlay}>
          <View style={styles.alertModal}>
            <SafeText style={styles.alertTitle}>{optimizationAlertTitle}</SafeText>
            <SafeText style={styles.alertMessage}>{optimizationAlertMessage}</SafeText>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => {
                setShowOptimizationAlert(false)
                setOptimizationAlertMessage('')
                setOptimizationAlertTitle('Optimization')
              }}
            >
              <SafeText style={styles.alertButtonText}>OK</SafeText>
            </TouchableOpacity>
          </View>
        </View>
      )}
      </Animated.ScrollView>
      </LinearGradient>
    </MotionProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: Platform.OS === 'web' ? 16 : 40,
    borderBottomWidth: 1,
    ...(Platform.OS === 'web' && {
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }),
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 32,
  },
  content: {
    padding: 20,
  },
  tripHeader: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    }),
  },
  tripName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  destination: {
    fontSize: 18,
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
    marginLeft: 6,
  },
  days: {
    fontSize: 14,
    marginLeft: 8,
  },
  duration: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
    marginTop: 8,
  },
  notesSection: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    }),
  },
  notesText: {
    fontSize: 16,
    lineHeight: 24,
  },
  calendarSection: {
    marginBottom: 20,
  },
  activitiesSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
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
    textAlign: 'center',
  },
  itinerarySection: {
    marginBottom: 20,
  },
  itineraryContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 16,
  },
  dayCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 16,
    marginBottom: 16,
  },
  dayCardLast: {
    borderBottomWidth: 0,
    marginBottom: 0,
    paddingBottom: 0,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  dayActivities: {
    gap: 12,
  },
  dayActivityItem: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
  },
  activityTimeBadge: {
    backgroundColor: '#4A90E2',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTimeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  activityDetails: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  activityLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  activityLocationText: {
    fontSize: 12,
    color: '#666',
  },
  noActivitiesText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  alertOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
  },
  alertModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxWidth: 400,
    width: '90%',
    ...shadows.lg,
  },
  alertTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 24,
  },
  alertButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  alertButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  testButton: {
    backgroundColor: '#4A90E2',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    ...shadows.sm,
  },
  testButtonDisabled: {
    opacity: 0.6,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
})

/**
 * Alerts Modal
 * Displays all active signals with options to apply or dismiss
 */

import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect } from 'react'
import {
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native'
import Animated, { SlideInUp, SlideOutDown } from 'react-native-reanimated'

import { LinearGradient } from 'expo-linear-gradient'
import { applyChanges, dismissSignal, createTestSignals } from '../../api/adaptive'
import { spacing, borderRadius, colors, shadows } from '../../utils/typography'
import useTheme from '../../hooks/useTheme'
import { glowStyle } from '../../theme/glow'
import SafeText from '../SafeText'

const TYPE_ICONS = {
  weather: '🌧',
  closure: '❌',
  flight_delay: '✈️',
  pacing: '😓',
  gps: '📍',
  food: '🍽',
  group: '👥',
  optimize: '✨',
}

const TYPE_COLORS = {
  weather: '#4A90E2',
  closure: '#FF6B6B',
  flight_delay: '#FFA500',
  pacing: '#FF6B6B',
  gps: '#9B59B6',
  food: '#F39C12',
  group: '#3498DB',
  optimize: colors.primary,
}

export default function AlertsModal({
  visible,
  onClose,
  signals,
  tripId,
  onSignalApplied,
  onSignalDismissed,
  onShowAlternatives,
}) {
  const { theme } = useTheme()
  const [processing, setProcessing] = useState(null)
  const [creatingTestSignals, setCreatingTestSignals] = useState(false)

  // Debug: Log modal state
  useEffect(() => {
    console.log('[AlertsModal] Modal state:', {
      visible,
      signalsCount: signals?.length || 0,
      signals: signals, // Log full signals array
      tripId,
      hasTripId: !!tripId,
      onShowAlternatives: !!onShowAlternatives,
      creatingTestSignals,
    })
    if (signals && signals.length > 0) {
      console.log('[AlertsModal] Signal details:', signals.map(s => ({
        id: s.id,
        type: s.type,
        status: s.status,
        message: s.message,
      })))
    }
  }, [visible, signals, tripId, onShowAlternatives, creatingTestSignals])

  const handleCreateTestSignals = async () => {
    if (!tripId || creatingTestSignals) return

    try {
      setCreatingTestSignals(true)
      console.log('[AlertsModal] Creating test signals for trip:', tripId)
      const result = await createTestSignals(tripId)
      console.log('[AlertsModal] Test signals created:', result)
      
      // Refresh signals after creating
      if (onSignalApplied) {
        // Use a small delay to allow backend to process
        setTimeout(() => {
          onSignalApplied(null) // Pass null since we're just refreshing
        }, 500)
      }
    } catch (error) {
      console.error('[AlertsModal] Error creating test signals:', error)
    } finally {
      setCreatingTestSignals(false)
    }
  }

  const handleApply = async signal => {
    if (!tripId || processing) return

    try {
      setProcessing(signal.id)
      await applyChanges(tripId, signal.id)

      if (onSignalApplied) {
        onSignalApplied(signal)
      }
    } catch (error) {
      console.error('Error applying signal:', error)
      // You might want to show an error alert here
    } finally {
      setProcessing(null)
    }
  }

  const handleDismiss = async signal => {
    if (!tripId || processing) return

    try {
      setProcessing(signal.id)
      await dismissSignal(tripId, signal.id)

      if (onSignalDismissed) {
        onSignalDismissed(signal)
      }
    } catch (error) {
      console.error('Error dismissing signal:', error)
    } finally {
      setProcessing(null)
    }
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
        <LinearGradient
          colors={theme.gradient}
          style={{ flex: 1, paddingTop: 80 }}
        >
          <Animated.View 
            entering={SlideInUp.springify().damping(20)}
            exiting={SlideOutDown.springify().mass(0.4)}
            style={[styles.container, { backgroundColor: 'transparent' }]}
          >
            <View style={[styles.header, { borderBottomColor: theme.palette.border }]}>
              <SafeText style={[styles.title, { color: theme.palette.text }]}>Smart Trip Alerts</SafeText>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={theme.palette.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
            {!signals || signals.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={48} color={theme.palette.primary} />
                <SafeText style={[styles.emptyText, { color: theme.palette.text }]}>No active alerts</SafeText>
                <SafeText style={[styles.emptySubtext, { color: theme.palette.textSecondary }]}>
                  Your trip is looking good!
                </SafeText>
                {console.log('[AlertsModal] Rendering test button, tripId:', tripId, 'creatingTestSignals:', creatingTestSignals)}
                <TouchableOpacity
                  style={[
                    styles.testButton,
                    {
                      backgroundColor: tripId ? theme.palette.primary : theme.palette.border,
                      opacity: tripId ? 1 : 0.5,
                      minHeight: 44, // Make it more visible
                    },
                  ]}
                  onPress={handleCreateTestSignals}
                  disabled={!tripId || creatingTestSignals}
                >
                  {creatingTestSignals ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <SafeText style={[styles.testButtonText, { color: '#FFFFFF', fontSize: 16 }]}>
                      {tripId ? 'Create Test Signals' : 'No Trip ID Available'}
                    </SafeText>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              signals.map(signal => (
                <View 
                  key={signal.id} 
                  style={[
                    styles.signalCard, 
                    {
                      backgroundColor: theme.palette.card,
                      borderColor: theme.palette.border,
                      borderWidth: 1,
                      borderRadius: 16,
                    },
                    glowStyle(theme, 1.1)
                  ]}
                >
                  <View style={styles.signalHeader}>
                    <View
                      style={[
                        styles.typeBadge,
                        { backgroundColor: TYPE_COLORS[signal.type] || colors.primary },
                      ]}
                    >
                      <SafeText style={styles.typeIcon}>
                        {TYPE_ICONS[signal.type] || '⚠️'}
                      </SafeText>
                      <SafeText style={styles.typeText}>
                        {(signal.type || 'alert').toUpperCase()}
                      </SafeText>
                    </View>
                  </View>

                  <SafeText style={styles.message}>{signal.message}</SafeText>

                  {signal.suggested_changes?.recommendations && (
                    <View style={styles.recommendations}>
                      <SafeText style={styles.recommendationsTitle}>
                        Recommendations:
                      </SafeText>
                      {signal.suggested_changes.recommendations.map((rec, index) => (
                        <SafeText key={index} style={styles.recommendationItem}>
                          • {rec}
                        </SafeText>
                      ))}
                    </View>
                  )}

                  {onShowAlternatives ? (
                    <TouchableOpacity
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: spacing.sm,
                        marginTop: spacing.sm,
                        marginBottom: spacing.sm,
                        backgroundColor: theme.palette.primary + '15',
                        borderRadius: borderRadius.sm,
                        borderWidth: 2,
                        borderColor: theme.palette.primary,
                        minHeight: 44,
                      }}
                      onPress={() => {
                        console.log('[AlertsModal] View Alternatives clicked for signal:', signal.id, signal)
                        // Close this modal first on mobile to avoid modal stacking issues
                        if (onClose) {
                          onClose()
                        }
                        // Small delay to ensure modal closes before opening alternatives
                        setTimeout(() => {
                          if (onShowAlternatives) {
                            onShowAlternatives(signal)
                          }
                        }, 300)
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="swap-horizontal" size={20} color={theme.palette.primary} />
                      <SafeText style={{ color: theme.palette.primary, fontWeight: '700', marginLeft: spacing.xs, fontSize: 16 }}>
                        View Alternatives
                      </SafeText>
                    </TouchableOpacity>
                  ) : null}

                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={[styles.button, styles.dismissButton]}
                      onPress={() => handleDismiss(signal)}
                      disabled={processing === signal.id}
                    >
                      {processing === signal.id ? (
                        <ActivityIndicator size="small" color="#666" />
                      ) : (
                        <>
                          <Ionicons name="close-circle" size={18} color="#666" />
                          <SafeText style={styles.dismissButtonText}>Dismiss</SafeText>
                        </>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.button, styles.applyButton]}
                      onPress={() => handleApply(signal)}
                      disabled={processing === signal.id}
                    >
                      {processing === signal.id ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                          <SafeText style={styles.applyButtonText}>Apply Change</SafeText>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
            </ScrollView>
          </Animated.View>
        </LinearGradient>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    maxHeight: '80%',
    ...shadows.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  closeButton: {
    padding: spacing.xs,
  },
  content: {
    padding: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: spacing.xs,
  },
  testButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  signalCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  signalHeader: {
    marginBottom: spacing.sm,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    gap: spacing.xs,
  },
  typeIcon: {
    fontSize: 16,
  },
  typeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: spacing.sm,
  },
  recommendations: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    padding: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.sm,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: spacing.xs,
  },
  recommendationItem: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    gap: spacing.xs,
  },
  dismissButton: {
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dismissButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: colors.primary,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
})

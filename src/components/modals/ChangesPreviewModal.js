/**
 * Changes Preview Modal
 * Shows before/after comparison of itinerary changes
 */

import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect } from 'react'
import { View, Modal, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'

import { colors, spacing, borderRadius, shadows } from '../../utils/typography'
import useTheme from '../../hooks/useTheme'
import { glowStyle } from '../../theme/glow'
import SafeText from '../SafeText'

export default function ChangesPreviewModal({
  visible,
  onClose,
  beforeItinerary,
  afterItinerary,
  onConfirm,
}) {
  // Debug logging
  useEffect(() => {
    if (visible) {
      console.log('[ChangesPreviewModal] Modal opened', {
        hasBefore: !!beforeItinerary,
        beforeDays: beforeItinerary?.itinerary?.length || 0,
        beforeItinerary: JSON.stringify(beforeItinerary, null, 2),
        hasAfter: !!afterItinerary,
        afterDays: afterItinerary?.itinerary?.length || 0,
        afterItinerary: JSON.stringify(afterItinerary, null, 2),
      })
    }
  }, [visible, beforeItinerary, afterItinerary])
  
  const { theme } = useTheme()
  
  const renderDayComparison = (day, index) => {
    const beforeDay = beforeItinerary?.itinerary?.[index]
    const afterDay = afterItinerary?.itinerary?.[index]

    if (!beforeDay && !afterDay) return null

    return (
      <View 
        key={index} 
        style={[
          styles.dayCard,
          {
            backgroundColor: theme.palette.card,
            borderColor: theme.palette.border,
            borderWidth: 1,
            borderRadius: 16,
          },
          glowStyle(theme, 1.1)
        ]}
      >
        <SafeText style={styles.dayTitle}>
          Day {index + 1} - {day?.date || beforeDay?.date || afterDay?.date}
        </SafeText>

        <View style={styles.comparisonRow}>
          <View style={styles.beforeColumn}>
            <SafeText style={styles.columnTitle}>Before</SafeText>
            {beforeDay?.activities?.map((activity, actIndex) => (
              <View key={actIndex} style={styles.activityItem}>
                <SafeText style={styles.activityName}>{activity.name}</SafeText>
                <SafeText style={styles.activityTime}>
                  {activity.startTime} - {activity.endTime}
                </SafeText>
              </View>
            ))}
          </View>

          <View style={styles.arrowColumn}>
            <Ionicons name="arrow-forward" size={24} color={colors.primary} />
          </View>

          <View style={styles.afterColumn}>
            <SafeText style={styles.columnTitle}>After</SafeText>
            {afterDay?.activities?.map((activity, actIndex) => {
              const isNew = !beforeDay?.activities?.some(a => a.name === activity.name)
              return (
                <View
                  key={actIndex}
                  style={[styles.activityItem, isNew && styles.newActivity]}
                >
                  <SafeText style={styles.activityName}>{activity.name}</SafeText>
                  <SafeText style={styles.activityTime}>
                    {activity.startTime} - {activity.endTime}
                  </SafeText>
                  {isNew && <SafeText style={styles.newBadge}>NEW</SafeText>}
                </View>
              )
            })}
          </View>
        </View>
      </View>
    )
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <LinearGradient colors={theme.gradient} style={{ flex: 1, paddingTop: 80 }}>
          <View style={[styles.container, { backgroundColor: 'transparent' }]}>
          <View style={styles.header}>
            <SafeText style={styles.title}>Preview Changes</SafeText>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <SafeText style={styles.subtitle}>
              Review the optimized itinerary before applying changes
            </SafeText>

            {beforeItinerary?.itinerary && beforeItinerary.itinerary.length > 0 ? (
              beforeItinerary.itinerary.map((day, index) =>
                renderDayComparison(day, index)
              )
            ) : afterItinerary?.itinerary && afterItinerary.itinerary.length > 0 ? (
              // Show only "after" if there's no "before" but there is an "after"
              afterItinerary.itinerary.map((day, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.dayCard,
                    {
                      backgroundColor: theme.palette.card,
                      borderColor: theme.palette.border,
                      borderWidth: 1,
                      borderRadius: 16,
                    },
                    glowStyle(theme, 1.1)
                  ]}
                >
                  <SafeText style={styles.dayTitle}>
                    Day {index + 1} - {day?.date || 'Date TBD'}
                  </SafeText>
                  <View style={styles.afterColumn}>
                    <SafeText style={styles.columnTitle}>Optimized Itinerary</SafeText>
                    {day?.activities?.map((activity, actIndex) => (
                      <View key={actIndex} style={styles.activityItem}>
                        <SafeText style={styles.activityName}>
                          {activity.name || activity.title}
                        </SafeText>
                        <SafeText style={styles.activityTime}>
                          {activity.startTime} - {activity.endTime}
                        </SafeText>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <SafeText style={styles.emptyText}>
                  {afterItinerary && Object.keys(afterItinerary).length > 0
                    ? 'Optimization applied, but no itinerary structure exists yet'
                    : 'No itinerary data available'}
                </SafeText>
                <SafeText style={styles.emptySubtext}>
                  {afterItinerary && Object.keys(afterItinerary).length > 0
                    ? 'The optimizer created the structure. Generate an AI itinerary to see full optimization changes.'
                    : 'Generate an AI itinerary first to see optimization changes'}
                </SafeText>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <SafeText style={styles.cancelButtonText}>Cancel</SafeText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={onConfirm}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <SafeText style={styles.confirmButtonText}>Apply Changes</SafeText>
            </TouchableOpacity>
          </View>
        </View>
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
    maxHeight: '90%',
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
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  dayCard: {
    backgroundColor: '#F9F9F9',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: spacing.sm,
  },
  comparisonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  beforeColumn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
  },
  afterColumn: {
    flex: 1,
    backgroundColor: '#F0F9FF',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
  },
  arrowColumn: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  columnTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#666',
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  activityItem: {
    padding: spacing.xs,
    marginBottom: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: '#F9F9F9',
  },
  newActivity: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  activityName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  activityTime: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  newBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  cancelButton: {
    backgroundColor: '#F0F0F0',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: colors.primary,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
})

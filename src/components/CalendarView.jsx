import { Ionicons } from '@expo/vector-icons'
import React, { useState, useMemo } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native'

import { typography, colors, borderRadius, shadows } from '../utils/typography'

/**
 * CalendarView Component
 * Displays a calendar with activities marked on specific dates
 * Used in ItineraryScreen to show trip timeline
 */
export default function CalendarView({
  startDate,
  endDate,
  activities = [],
  onDateSelect,
  selectedDate,
  style,
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (startDate) {
      return new Date(startDate)
    }
    return new Date()
  })

  const getDaysInMonth = date => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const activitiesByDate = useMemo(() => {
    const map = {}
    activities.forEach(activity => {
      const date = activity.activity_date || activity.date
      if (date) {
        const dateKey = date.split('T')[0] // Get YYYY-MM-DD part
        if (!map[dateKey]) {
          map[dateKey] = []
        }
        map[dateKey].push(activity)
      }
    })
    return map
  }, [activities])

  const isDateInTripRange = date => {
    if (!startDate || !endDate) return false
    const checkDate = new Date(date)
    const start = new Date(startDate)
    const end = new Date(endDate)
    return checkDate >= start && checkDate <= end
  }

  const hasActivities = day => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    const dateKey = date.toISOString().split('T')[0]
    return activitiesByDate[dateKey] && activitiesByDate[dateKey].length > 0
  }

  const getActivityCount = day => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    const dateKey = date.toISOString().split('T')[0]
    return activitiesByDate[dateKey]?.length || 0
  }

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const formatMonthYear = date => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).replace(/\./g, '') // Remove periods
  }

  const handleDatePress = day => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    const dateKey = date.toISOString().split('T')[0]
    if (onDateSelect) {
      onDateSelect(dateKey)
    }
  }

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth)
  const today = new Date()
  const isToday = day => {
    const date = new Date(year, month, day)
    return date.toDateString() === today.toDateString()
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const days = []

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null)
  }

  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day)
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={goToPreviousMonth}
          style={styles.navButton}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <Ionicons name="chevron-back" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.monthYear}>{formatMonthYear(currentMonth)}</Text>
        <TouchableOpacity
          onPress={goToNextMonth}
          style={styles.navButton}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <Ionicons name="chevron-forward" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekDaysContainer}>
        {weekDays.map(day => (
          <View key={day} style={styles.weekDay}>
            <Text style={styles.weekDayText}>{day}</Text>
          </View>
        ))}
      </View>

      <View style={styles.daysContainer}>
        {days.map((day, index) => {
          if (day === null) {
            return <View key={`empty-${index}`} style={styles.dayCell} />
          }

          const date = new Date(year, month, day)
          const dateKey = date.toISOString().split('T')[0]
          const inRange = isDateInTripRange(date)
          const hasActivity = hasActivities(day)
          const activityCount = getActivityCount(day)
          const today = isToday(day)
          const isSelected = selectedDate && dateKey === selectedDate

          return (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayCell,
                today && styles.todayCell,
                inRange && styles.inRangeCell,
                hasActivity && styles.hasActivityCell,
                isSelected && styles.selectedCell,
              ]}
              onPress={() => handleDatePress(day)}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text
                style={[
                  styles.dayText,
                  today && styles.todayText,
                  inRange && styles.inRangeText,
                  hasActivity && styles.hasActivityText,
                  isSelected && styles.selectedText,
                ]}
              >
                {day}
              </Text>
              {hasActivity && (
                <View style={styles.activityIndicator}>
                  <View style={styles.activityDot} />
                  {activityCount > 1 && (
                    <Text style={styles.activityCount}>{activityCount}</Text>
                  )}
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </View>

      {startDate && endDate && (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendColor, { backgroundColor: colors.primary + '30' }]}
            />
            <Text style={styles.legendText}>Trip dates</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: colors.primary }]} />
            <Text style={styles.legendText}>Has activities</Text>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: borderRadius.lg,
    padding: 16,
    ...shadows.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
    borderRadius: borderRadius.sm,
  },
  monthYear: {
    ...typography.h5,
    color: colors.text.primary,
    fontWeight: '700',
  },
  weekDaysContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    ...typography.caption,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.sm,
    margin: 2,
    position: 'relative',
  },
  dayText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  todayCell: {
    backgroundColor: colors.primary + '20',
  },
  todayText: {
    color: colors.primary,
    fontWeight: '700',
  },
  inRangeCell: {
    backgroundColor: colors.primary + '15',
  },
  inRangeText: {
    color: colors.primary,
  },
  hasActivityCell: {
    backgroundColor: colors.primary + '30',
  },
  hasActivityText: {
    color: colors.primary,
    fontWeight: '600',
  },
  selectedCell: {
    backgroundColor: colors.primary,
  },
  selectedText: {
    color: '#fff',
    fontWeight: '700',
  },
  activityIndicator: {
    position: 'absolute',
    bottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  activityDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  activityCount: {
    fontSize: 8,
    color: colors.primary,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    ...typography.caption,
    color: colors.text.secondary,
  },
})

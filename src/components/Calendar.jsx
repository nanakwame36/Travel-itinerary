import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import SafeText from './SafeText'


/**
 * Calendar Component
 * Works on both web and native platforms
 * Supports single date selection, date range, and calendar view
 */
export default function Calendar({
  value,
  onChange,
  mode = 'single', // 'single' | 'range'
  minDate,
  maxDate,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  style,
  showHeader = true,
  showTodayButton = true,
  compact = false, // Show as small button selector
  placeholder = 'Select date',
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(() => (value ? new Date(value) : null))
  const [rangeStart, setRangeStart] = useState(() => (startDate ? new Date(startDate) : null))
  const [rangeEnd, setRangeEnd] = useState(() => (endDate ? new Date(endDate) : null))
  const [isOpen, setIsOpen] = useState(false)
  const prevValueRef = useRef(value)
  const prevStartDateRef = useRef(startDate)
  const prevEndDateRef = useRef(endDate)

  useEffect(() => {
    if (value !== prevValueRef.current) {
      prevValueRef.current = value
      if (value) {
        const newDate = new Date(value)
        setTimeout(() => setSelectedDate(newDate), 0)
      } else {
        setTimeout(() => setSelectedDate(null), 0)
      }
    }
  }, [value])

  useEffect(() => {
    if (startDate !== prevStartDateRef.current) {
      prevStartDateRef.current = startDate
      if (startDate) {
        const newDate = new Date(startDate)
        setTimeout(() => setRangeStart(newDate), 0)
      } else {
        setTimeout(() => setRangeStart(null), 0)
      }
    }
  }, [startDate])

  useEffect(() => {
    if (endDate !== prevEndDateRef.current) {
      prevEndDateRef.current = endDate
      if (endDate) {
        const newDate = new Date(endDate)
        setTimeout(() => setRangeEnd(newDate), 0)
      } else {
        setTimeout(() => setRangeEnd(null), 0)
      }
    }
  }, [endDate])

  const getDaysInMonth = date => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const isDateDisabled = date => {
    // Always disable past dates (before today)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (date < today) return true

    // Also respect minDate and maxDate if provided
    if (minDate) {
      const min = new Date(minDate)
      min.setHours(0, 0, 0, 0)
      if (date < min) return true
    }
    if (maxDate) {
      const max = new Date(maxDate)
      max.setHours(0, 0, 0, 0)
      if (date > max) return true
    }
    return false
  }

  const isDateInRange = date => {
    if (mode !== 'range' || !rangeStart || !rangeEnd) return false
    return date >= rangeStart && date <= rangeEnd
  }

  const isDateSelected = date => {
    if (mode === 'single') {
      return selectedDate && date.toDateString() === selectedDate.toDateString()
    }
    if (mode === 'range') {
      return (
        (rangeStart && date.toDateString() === rangeStart.toDateString()) ||
        (rangeEnd && date.toDateString() === rangeEnd.toDateString())
      )
    }
    return false
  }

  const handleDateSelect = day => {
    const selected = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)

    if (isDateDisabled(selected)) return

    if (mode === 'single') {
      setSelectedDate(selected)
      // Call onChange immediately for better responsiveness
      if (onChange) {
        onChange(selected.toISOString().split('T')[0])
      }
      // Don't close calendar immediately - let user see the selection
      // Only close if in compact mode (modal)
      if (compact) {
        setIsOpen(false)
      }
    } else if (mode === 'range') {
      // Improved range selection logic - more responsive
      if (!rangeStart || (rangeStart && rangeEnd)) {
        // Start new range (or reset if both are selected)
        setRangeStart(selected)
        setRangeEnd(null)
        // Immediately call callbacks without setTimeout for better responsiveness
        if (onStartDateChange) {
          onStartDateChange(selected.toISOString().split('T')[0])
        }
        if (onEndDateChange) {
          onEndDateChange('')
        }
      } else if (rangeStart && !rangeEnd) {
        // Complete range
        if (selected < rangeStart) {
          // Selected date is before start, swap them
          const newEnd = rangeStart
          setRangeStart(selected)
          setRangeEnd(newEnd)
          // Immediately call callbacks
          if (onStartDateChange) {
            onStartDateChange(selected.toISOString().split('T')[0])
          }
          if (onEndDateChange) {
            onEndDateChange(newEnd.toISOString().split('T')[0])
          }
        } else {
          // Normal case: end date after start
          setRangeEnd(selected)
          if (onEndDateChange) {
            onEndDateChange(selected.toISOString().split('T')[0])
          }
        }
      }
    }
  }

  const goToPreviousMonth = () => {
    const newMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    // Don't allow going to past months (only current month and future)
    const today = new Date()
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    if (newMonth >= currentMonthStart) {
      setCurrentMonth(newMonth)
    }
  }

  const goToNextMonth = () => {
    // Allow going to any future month
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const canGoToPreviousMonth = () => {
    const today = new Date()
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    return prevMonth >= currentMonthStart
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentMonth(today)
    if (mode === 'single' && !selectedDate) {
      handleDateSelect(today.getDate())
    }
  }

  const formatMonthYear = date => {
    // Remove any periods that might cause text node issues
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).replace(/\./g, '')
  }

  // Helper to format date without periods (to avoid text node errors)
  const formatDateSafe = (date, includeYear = true) => {
    if (!date) return ''
    try {
      const d = new Date(date)
      if (isNaN(d.getTime())) return ''
      const month = d.toLocaleDateString('en-US', { month: 'short' }).replace(/\./g, '')
      const day = d.getDate()
      const year = includeYear ? d.getFullYear() : ''
      // Remove any periods and ensure clean formatting
      const result = includeYear ? `${month} ${day} ${year}` : `${month} ${day}`
      return result.replace(/\./g, '')
    } catch (e) {
      return ''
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

  const renderCalendar = () => (
    <View style={styles.calendarContainer} pointerEvents="box-none">
      {showHeader && (
        <View style={styles.header}>
          <TouchableOpacity
            onPress={goToPreviousMonth}
            style={styles.navButton}
            disabled={!canGoToPreviousMonth()}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <Ionicons
              name="chevron-back"
              size={20}
              color={canGoToPreviousMonth() ? colors.primary : 'rgba(255, 255, 255, 0.3)'}
            />
          </TouchableOpacity>
          <SafeText style={styles.monthYear}>{formatMonthYear(currentMonth)}</SafeText>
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
      )}

      <View style={styles.weekDaysContainer}>
        {weekDays.map(day => (
          <View key={day} style={styles.weekDay}>
            <SafeText style={styles.weekDayText}>{day}</SafeText>
          </View>
        ))}
      </View>

      <View style={styles.daysContainer}>
        {days.map((day, index) => {
          if (day === null) {
            return <View key={`empty-${index}`} style={styles.dayCell} />
          }

          const date = new Date(year, month, day)
          const disabled = isDateDisabled(date)
          const selected = isDateSelected(date)
          const inRange = isDateInRange(date)
          const today = isToday(day)

          return (
            <TouchableOpacity
              key={day}
              style={[
                styles.dayCell,
                today && styles.todayCell,
                selected && styles.selectedCell,
                inRange && !selected && styles.rangeCell,
                disabled && styles.disabledCell,
              ]}
              onPress={() => handleDateSelect(day)}
              disabled={disabled}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <SafeText
                style={[
                  styles.dayText,
                  today && styles.todayText,
                  selected && styles.selectedText,
                  inRange && !selected && styles.rangeText,
                  disabled && styles.disabledText,
                ]}
              >
                {day}
              </SafeText>
            </TouchableOpacity>
          )
        })}
      </View>

      {showTodayButton && (
        <TouchableOpacity
          style={styles.todayButton}
          onPress={goToToday}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <SafeText style={styles.todayButtonText}>Today</SafeText>
        </TouchableOpacity>
      )}
    </View>
  )

  // Compact mode: Show as small button that opens modal
  if (compact) {
    const displayText =
      mode === 'single'
        ? selectedDate
          ? formatDateSafe(selectedDate, true)
          : placeholder
        : rangeStart && rangeEnd
          ? `${formatDateSafe(rangeStart, false)} - ${formatDateSafe(rangeEnd, true)}`
          : rangeStart
            ? `${formatDateSafe(rangeStart, false)} - Select end date`
            : placeholder

    return (
      <View style={[styles.container, style]}>
        <TouchableOpacity
          style={styles.compactTrigger}
          onPress={() => setIsOpen(true)}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <SafeText style={styles.compactTriggerText} numberOfLines={1}>
            {displayText}
          </SafeText>
          <Ionicons name="chevron-down" size={16} color="rgba(255, 255, 255, 0.7)" />
        </TouchableOpacity>

        <Modal
          visible={isOpen}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setIsOpen(false)}
        >
          <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <View style={styles.modalContent}>
                  {/* Month Navigation Header */}
                  <View style={styles.compactHeader}>
                    <TouchableOpacity
                      onPress={goToPreviousMonth}
                      style={[
                        styles.navButton,
                        !canGoToPreviousMonth() && styles.navButtonDisabled,
                      ]}
                      disabled={!canGoToPreviousMonth()}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons
                        name="chevron-back"
                        size={20}
                        color={
                          canGoToPreviousMonth()
                            ? colors.primary
                            : 'rgba(255, 255, 255, 0.3)'
                        }
                      />
                    </TouchableOpacity>
                    <SafeText style={styles.monthYear}>
                      {formatMonthYear(currentMonth)}
                    </SafeText>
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

                  {/* Calendar for current month */}
                  <View style={styles.calendarContainer}>
                    <View style={styles.weekDaysContainer}>
                      {weekDays.map(day => (
                        <View key={day} style={styles.weekDay}>
                          <SafeText style={styles.weekDayText}>{day}</SafeText>
                        </View>
                      ))}
                    </View>
                    <View style={styles.daysContainer}>
                      {days.map((day, index) => {
                        if (day === null) {
                          return <View key={`empty-${index}`} style={styles.dayCell} />
                        }

                        const date = new Date(year, month, day)
                        const disabled = isDateDisabled(date)
                        const selected = isDateSelected(date)
                        const today = isToday(day)

                        return (
                          <TouchableOpacity
                            key={day}
                            style={[
                              styles.dayCell,
                              today && styles.todayCell,
                              selected && styles.selectedCell,
                              disabled && styles.disabledCell,
                            ]}
                            onPress={() => handleDateSelect(day)}
                            disabled={disabled}
                            {...(Platform.OS === 'web'
                              ? { 'data-button': 'true', className: 'clickable' }
                              : {})}
                          >
                            <SafeText
                              style={[
                                styles.dayText,
                                today && styles.todayText,
                                selected && styles.selectedText,
                                disabled && styles.disabledText,
                              ]}
                            >
                              {day}
                            </SafeText>
                          </TouchableOpacity>
                        )
                      })}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setIsOpen(false)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    <SafeText style={styles.closeButtonText}>Done</SafeText>
                  </TouchableOpacity>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>
    )
  }

  // If compact is false, show calendar inline (both web and native)
  if (!compact) {
    return (
      <View style={[styles.container, style]} pointerEvents="box-none">
        {renderCalendar()}
      </View>
    )
  }

  if (Platform.OS === 'web') {
    // Web: Use Modal component which handles portals automatically
    return (
      <View style={[styles.container, style]}>
        <TouchableOpacity
          style={styles.triggerButton}
          onPress={() => setIsOpen(!isOpen)}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <Ionicons
            name="calendar-outline"
            size={20}
            color={colors.primary}
            style={{ marginRight: 8 }}
          />
          <SafeText style={styles.triggerText}>
            {mode === 'single'
              ? selectedDate
                ? formatDateSafe(selectedDate, true)
                : 'Select date'
              : rangeStart && rangeEnd
                ? `${formatDateSafe(rangeStart, false)} - ${formatDateSafe(rangeEnd, true)}`
                : rangeStart
                  ? `${formatDateSafe(rangeStart, false)} - Select end date`
                  : 'Select dates'}
          </SafeText>
        </TouchableOpacity>

        <Modal
          visible={isOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsOpen(false)}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setIsOpen(false)}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={e => e.stopPropagation()}
              style={styles.modalContentWrapper}
            >
              <View style={styles.modalContent}>
                {renderCalendar()}
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setIsOpen(false)}
                  {...(Platform.OS === 'web'
                    ? { 'data-button': 'true', className: 'clickable' }
                    : {})}
                >
                  <SafeText style={styles.closeButtonText}>Close</SafeText>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </View>
    )
  }

  // Native: Show calendar inline or in modal
  return <View style={[styles.container, style]}>{renderCalendar()}</View>
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  triggerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: borderRadius.md,
    padding: 12,
  },
  triggerText: {
    ...typography.body,
    color: '#FFFFFF',
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContentWrapper: {
    width: '90%',
    maxWidth: 420,
    maxHeight: '85%',
    alignSelf: 'center',
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.lg,
    padding: 20,
    ...shadows.xl,
    width: '100%',
    maxHeight: 600,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  calendarContainer: {
    width: '100%',
    pointerEvents: 'auto',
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
    color: '#FFFFFF',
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
    color: 'rgba(255, 255, 255, 0.7)',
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
  },
  dayText: {
    ...typography.body,
    color: '#FFFFFF',
  },
  todayCell: {
    backgroundColor: colors.primary + '20',
  },
  todayText: {
    color: colors.primary,
    fontWeight: '700',
  },
  selectedCell: {
    backgroundColor: colors.primary,
  },
  selectedText: {
    color: '#fff',
    fontWeight: '700',
  },
  rangeCell: {
    backgroundColor: colors.primary + '30',
  },
  rangeText: {
    color: colors.primary,
  },
  disabledCell: {
    opacity: 0.3,
  },
  disabledText: {
    color: 'rgba(255, 255, 255, 0.3)',
  },
  todayButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  todayButtonText: {
    ...typography.button,
    color: '#fff',
  },
  closeButton: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#0A0A0A',
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButtonText: {
    ...typography.button,
    color: '#FFFFFF',
  },
  compactTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 0,
  },
  compactTriggerText: {
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  multiMonthContainer: {
    maxHeight: 500,
    marginBottom: spacing.md,
  },
  monthSection: {
    marginBottom: spacing.xl,
  },
  monthSectionTitle: {
    ...typography.h3,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
})

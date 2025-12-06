import React, { useState } from 'react'
import { View, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated from 'react-native-reanimated'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { usePressSpring } from '../motion/usePressSpring'
import { useLift } from '../motion/useLift'
import SmartBadge from './SmartBadge'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { glowStyle } from '../theme/glow'
import { handleImageError } from '../utils/unsplash'
import AnimatedImage from './AnimatedImage'

export default function ActivityCardA3({ activity, signals }) {
  const { theme } = useTheme()
  const { animatedStyle, pressIn, pressOut } = usePressSpring()
  const lift = useLift()
  const imageUrl = activity.image_url || activity.image || null
  const [imgSrc, setImgSrc] = useState(imageUrl ? { uri: imageUrl } : null)

  // Filter only alerts affecting this activity
  const activitySignals = signals?.filter(
    s => s.activity_id === activity.id || s.activity_id === activity._id
  ) || []

  const formatTime = timeString => {
    if (!timeString) return ''
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes} ${ampm}`
  }

  const time = activity.start_time || activity.startTime || activity.time || ''
  const location = activity.location?.address || activity.location || activity.location_name || ''

  return (
    <View
      style={{
        flexDirection: 'row',
        marginBottom: spacing.md,
        paddingLeft: spacing.xl + spacing.md,
        position: 'relative',
      }}
    >
      {/* Timeline dot */}
      <View
        style={{
          position: 'absolute',
          left: spacing.xl - 5,
          top: spacing.md + 4,
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: theme.palette.primary,
          borderWidth: 2,
          borderColor: theme.palette.card,
          zIndex: 1,
        }}
      />

      {/* Card */}
      <Animated.View style={[animatedStyle, lift.style]}>
        <Pressable
          style={{
            flex: 1,
            backgroundColor: theme.palette.card,
            borderRadius: 12,
            padding: spacing.md,
            borderWidth: 1,
            borderColor: theme.palette.border,
            ...glowStyle(theme, 0.8),
          }}
          onPressIn={() => {
            pressIn()
            lift.onPressIn()
          }}
          onPressOut={() => {
            pressOut()
            lift.onPressOut()
          }}
        >
        {/* Time and Title Row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
          {time && (
            <SafeText
              style={{
                ...typography.bodyBold,
                color: theme.palette.primary,
                marginRight: spacing.sm,
              }}
            >
              {formatTime(time)}
            </SafeText>
          )}
          <SafeText
            style={{
              ...typography.h3,
              color: theme.text,
              flex: 1,
            }}
          >
            {activity.title || activity.name}
          </SafeText>
          {activitySignals.length > 0 && (
            <View style={{ flexDirection: 'row' }}>
              {activitySignals.map((signal, idx) => (
                <SmartBadge key={idx} type={signal.type || signal.signal_type} />
              ))}
            </View>
          )}
        </View>

        {/* Location */}
        {location && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
            <Ionicons name="location-outline" size={14} color={theme.palette.textSecondary} />
            <SafeText
              style={{
                ...typography.small,
                color: theme.palette.textSecondary,
                marginLeft: spacing.xs,
              }}
            >
              {location}
            </SafeText>
          </View>
        )}

        {/* Description */}
        {activity.description && (
          <SafeText
            style={{
              ...typography.body,
              color: theme.palette.textSecondary,
              marginBottom: spacing.xs,
            }}
          >
            {activity.description}
          </SafeText>
        )}

        {/* Image */}
        {imgSrc && (
          <AnimatedImage
            source={imgSrc}
            style={{
              width: '100%',
              height: 120,
              borderRadius: 8,
              marginTop: spacing.sm,
            }}
            resizeMode="cover"
            onError={handleImageError(setImgSrc, activity.category?.toLowerCase() || 'travel')}
          />
        )}
        </Pressable>
      </Animated.View>
    </View>
  )
}


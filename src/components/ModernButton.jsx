import { Ionicons } from '@expo/vector-icons'
import React, { useRef } from 'react'
import { TouchableOpacity, Text, StyleSheet, Animated } from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

/**
 * Modern Button Component with clickable effects
 */
export default function ModernButton({
  title,
  onPress,
  variant = 'primary', // 'primary', 'secondary', 'outline'
  icon,
  iconPosition = 'left', // 'left' or 'right'
  style,
  textStyle,
  disabled = false,
  size = 'medium', // 'small', 'medium', 'large'
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current
  const shadowAnim = useRef(new Animated.Value(0)).current

  const handlePressIn = () => {
    if (disabled) return
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const handlePressOut = () => {
    if (disabled) return
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const getButtonStyle = () => {
    const baseStyle = {
      ...styles.button,
      ...styles[`button_${variant}`],
      ...styles[`button_${size}`],
    }

    if (disabled) {
      return { ...baseStyle, ...styles.buttonDisabled }
    }

    return baseStyle
  }

  const shadowOpacity = shadowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 0.4],
  })

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          shadowOpacity: variant === 'primary' ? shadowOpacity : undefined,
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={getButtonStyle()}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        disabled={disabled}
      >
        {icon && iconPosition === 'left' && (
          <Ionicons
            name={icon}
            size={20}
            color={variant === 'primary' ? '#FFFFFF' : colors.primary}
            style={styles.iconLeft}
          />
        )}
        <Text
          style={[
            styles.buttonText,
            styles[`buttonText_${variant}`],
            styles[`buttonText_${size}`],
            textStyle,
          ]}
        >
          {title}
        </Text>
        {icon && iconPosition === 'right' && (
          <Ionicons
            name={icon}
            size={20}
            color={variant === 'primary' ? '#FFFFFF' : colors.primary}
            style={styles.iconRight}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    ...shadows.clickable,
  },
  button_primary: {
    backgroundColor: colors.primary,
    borderWidth: 0,
  },
  button_secondary: {
    backgroundColor: colors.background.white,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.border.medium,
  },
  button_small: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  button_medium: {
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  button_large: {
    paddingVertical: spacing.md + 6,
    paddingHorizontal: spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    ...typography.button,
    fontWeight: '700',
  },
  buttonText_primary: {
    color: colors.text.inverse,
  },
  buttonText_secondary: {
    color: colors.primary,
  },
  buttonText_outline: {
    color: colors.text.primary,
  },
  buttonText_small: {
    ...typography.buttonSmall,
  },
  buttonText_medium: {
    ...typography.button,
  },
  buttonText_large: {
    ...typography.buttonLarge,
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
})

import { Ionicons } from '@expo/vector-icons'
import { useNavigation, useRoute } from '@react-navigation/native'
import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native'
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated'

import { useAuth } from '../context/AuthContext'
import { typography, colors, spacing } from '../utils/typography'

export default function BottomNavigation() {
  const navigation = useNavigation()
  const route = useRoute()
  const { isAuthenticated } = useAuth()

  // Don't show on web
  if (Platform.OS === 'web') {
    return null
  }

  // Don't show on auth screens (Login, SignUp)
  if (!isAuthenticated) {
    return null
  }

  // Don't show on auth-related routes
  const authRoutes = ['Login', 'SignUp']
  const currentRouteName = route?.name
  if (authRoutes.includes(currentRouteName)) {
    return null
  }

  const navItems = [
    {
      name: 'Explore',
      icon: 'compass-outline',
      activeIcon: 'compass',
      route: 'Home',
    },
    {
      name: 'Wishlist',
      icon: 'heart-outline',
      activeIcon: 'heart',
      route: 'Wishlist',
    },
    {
      name: 'Trips',
      icon: 'airplane-outline',
      activeIcon: 'airplane',
      route: 'Trips',
    },
    {
      name: 'Messages',
      icon: 'chatbubble-outline',
      activeIcon: 'chatbubble',
      route: 'Messages',
    },
    {
      name: 'Profile',
      icon: 'person-outline',
      activeIcon: 'person',
      route: 'Profile',
    },
  ]

  const handlePress = item => {
    if (navigation && item.route) {
      try {
        navigation.navigate(item.route)
      } catch (error) {
        console.log('Navigation error:', error)
      }
    }
  }

  const isActive = item => {
    return currentRouteName === item.route
  }

  return (
    <View style={styles.container}>
      {navItems.map(item => {
        const active = isActive(item)
        
        // A13 Part 3: Animated tab icon with lift + glow
        const animatedStyle = useAnimatedStyle(() => ({
          transform: [{ translateY: active ? withSpring(-6) : withSpring(0) }],
          shadowOpacity: active ? 0.25 : 0,
          shadowRadius: active ? 6 : 0,
        }))
        
        return (
          <TouchableOpacity
            key={item.route}
            style={[styles.navItem, active && styles.navItemActive]}
            onPress={() => handlePress(item)}
            activeOpacity={0.7}
          >
            <Animated.View style={animatedStyle}>
              <Ionicons
                name={active ? item.activeIcon : item.icon}
                size={26}
                color={active ? "#4C7DFA" : "#888"}
              />
            </Animated.View>
            <Text style={[styles.navLabel, active && styles.navLabelActive]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: spacing.xs,
    paddingBottom: Platform.OS === 'ios' ? spacing.md : spacing.sm,
    paddingHorizontal: spacing.xs,
    justifyContent: 'space-around',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000, // High z-index to appear above Expo dev menu banners
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    gap: 4,
  },
  navItemActive: {
    // Active state styling
  },
  navLabel: {
    ...typography.caption,
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  navLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
})

import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { View, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'


import { useAuth } from '../context/AuthContext'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import SafeText from './SafeText'

export default function AppHeader({ navigation }) {
  const { user, signOut, isAuthenticated } = useAuth()
  const [showMenu, setShowMenu] = useState(false)
  const hamburgerButtonRef = useRef(null)
  const isTogglingRef = useRef(false) // Prevent multiple simultaneous toggles

  // Single handler function to toggle menu
  const handleMenuToggle = useCallback(e => {
    // Prevent multiple handlers from firing
    if (isTogglingRef.current) {
      return
    }

    e?.preventDefault?.()
    e?.stopPropagation?.()
    e?.stopImmediatePropagation?.()

    isTogglingRef.current = true
    setShowMenu(prev => {
      const newState = !prev
      console.log('[AppHeader] Toggling menu from', prev, 'to', newState)
      // Reset flag after state update
      setTimeout(() => {
        isTogglingRef.current = false
      }, 100)
      return newState
    })
  }, [])

  // Web-specific: Add direct DOM click handler for better reliability
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // Try to find the button element
      const findButton = () => {
        // Try ref first
        if (hamburgerButtonRef.current) {
          return hamburgerButtonRef.current
        }
        // Fallback: find by data attribute
        return document.querySelector('[data-hamburger-button="true"]')
      }

      const setupListener = () => {
        const element = findButton()
        if (!element) {
          // Retry after a short delay if element not found
          setTimeout(setupListener, 100)
          return
        }

        // Use the shared handler
        const handleClick = e => {
          handleMenuToggle(e)
        }

        const handleMouseDown = e => {
          e.stopPropagation()
          // Don't toggle on mousedown, only on click
        }

        // Add event listener for click only (not touchstart to avoid double-firing)
        element.addEventListener('click', handleClick, true) // Capture phase

        // Force pointer-events and cursor via inline style with !important
        if (element.style) {
          element.style.setProperty('pointer-events', 'auto', 'important')
          element.style.setProperty('cursor', 'default', 'important')
          element.style.setProperty('z-index', '100003', 'important')
          element.style.setProperty('position', 'relative', 'important')
        }

        // Also force cursor on all child elements (especially SVG icons) - AGGRESSIVE
        const forceCursorOnChildren = () => {
          const allChildren = element.querySelectorAll('*')
          allChildren.forEach(child => {
            if (child.style) {
              child.style.setProperty('cursor', 'default', 'important')
              child.style.setProperty('pointer-events', 'none', 'important') // Children don't need to capture events
            }
            // Also set on the element itself via setAttribute for maximum compatibility
            if (child.setAttribute) {
              child.setAttribute(
                'style',
                (child.getAttribute('style') || '') + 'cursor: default !important;'
              )
            }
          })
        }

        // Force cursor immediately and on hover
        forceCursorOnChildren()

        // Also force on mouseenter to catch any dynamic changes
        element.addEventListener(
          'mouseenter',
          () => {
            if (element.style) {
              element.style.setProperty('cursor', 'default', 'important')
            }
            forceCursorOnChildren()
          },
          true
        )

        // Also fix parent elements - force default cursor on all parents
        let parent = element.parentElement
        let depth = 0
        while (parent && depth < 5) {
          if (parent.style) {
            parent.style.setProperty('pointer-events', 'auto', 'important')
            parent.style.setProperty('z-index', String(100000 - depth), 'important')
            parent.style.setProperty('cursor', 'default', 'important') // Force default cursor on parents
          }
          parent = parent.parentElement
          depth++
        }

        return () => {
          element.removeEventListener('click', handleClick, true)
        }
      }

      // Setup with multiple retries to catch element when it's ready
      let cleanup = null
      const trySetup = () => {
        cleanup = setupListener()
      }

      // Try immediately
      trySetup()

      // Retry after delays
      const timeout1 = setTimeout(trySetup, 100)
      const timeout2 = setTimeout(trySetup, 500)
      const timeout3 = setTimeout(trySetup, 1000)

      return () => {
        if (cleanup) cleanup()
        clearTimeout(timeout1)
        clearTimeout(timeout2)
        clearTimeout(timeout3)
      }
    }
  }, [showMenu, isAuthenticated]) // Re-run when menu state or auth changes

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel', onPress: () => setShowMenu(false) },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut()
            setShowMenu(false)
            // Navigation will be handled by App.js based on auth state
          } catch (error) {
            console.error('Logout error:', error)
            Alert.alert('Error', 'Failed to logout. Please try again.')
          }
        },
      },
    ])
  }

  const handleProfilePress = () => {
    setShowMenu(false)
    if (navigation) {
      navigation.navigate('Profile')
    }
  }

  const userName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Traveler'
  const userInitial = userName.charAt(0).toUpperCase()

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={Platform.OS === 'ios' ? ['top'] : []}
      {...(Platform.OS === 'web'
        ? {
            pointerEvents: 'box-none', // Allow clicks to pass through to children
          }
        : {})}
    >
      <View
        style={styles.container}
        {...(Platform.OS === 'web'
          ? {
              'data-header-container': 'true',
            }
          : {})}
      >
        {/* Logo/Title */}
        <View style={styles.leftSection}>
          <SafeText style={styles.logo} numberOfLines={1} ellipsizeMode="tail">
            TravelAI
          </SafeText>
        </View>

        {/* Right Section - Hamburger Menu (Web) or Hidden (Mobile - uses bottom nav) */}
        {isAuthenticated ? (
          Platform.OS === 'web' ? (
            <View
              style={styles.rightSection}
              {...(Platform.OS === 'web'
                ? {
                    'data-right-section': 'true',
                  }
                : {})}
            >
              <TouchableOpacity
                ref={hamburgerButtonRef}
                style={styles.hamburgerButton}
                onPress={handleMenuToggle}
                activeOpacity={0.7}
                {...(Platform.OS === 'web'
                  ? {
                      'data-button': 'true',
                      'data-hamburger-button': 'true',
                      className: 'hamburger-button',
                      onClick: handleMenuToggle, // Use same handler
                      onMouseDown: e => {
                        e.stopPropagation()
                        // Don't toggle on mousedown
                      },
                      // Prevent React Native from tracking touch events on web
                      onStartShouldSetResponder: () => false,
                      onResponderGrant: () => false,
                      onTouchStart: e => {
                        // Prevent React Native touch tracking
                        e.stopPropagation()
                      },
                    }
                  : {})}
              >
                <Ionicons
                  name="menu"
                  size={28}
                  color="#FFFFFF"
                  {...(Platform.OS === 'web'
                    ? {
                        style: {
                          pointerEvents: 'none', // Icon doesn't need to capture events
                        },
                      }
                    : {})}
                />
              </TouchableOpacity>

              {/* Dropdown Menu */}
              {showMenu && (
                <View
                  style={styles.menuContainer}
                  {...(Platform.OS === 'web' ? { 'data-menu-container': 'true' } : {})}
                >
                  <View style={styles.menu}>
                    {/* User Info */}
                    <View style={styles.menuHeader}>
                      <View style={styles.menuAvatar}>
                        <SafeText style={styles.menuAvatarText}>{userInitial}</SafeText>
                      </View>
                      <View style={styles.menuUserInfo}>
                        <SafeText style={styles.menuUserName}>{userName}</SafeText>
                        <SafeText style={styles.menuUserEmail} numberOfLines={1}>
                          {user?.email}
                        </SafeText>
                      </View>
                    </View>

                    <View style={styles.menuDivider} />

                    {/* Menu Items */}
                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={() => {
                        setShowMenu(false)
                        if (navigation) {
                          navigation.navigate('Home')
                        }
                      }}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="compass-outline" size={20} color="#FFFFFF" />
                      <SafeText style={styles.menuItemText}>Explore</SafeText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={() => {
                        setShowMenu(false)
                        if (navigation) {
                          navigation.navigate('Wishlist')
                        }
                      }}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="heart-outline" size={20} color="#FFFFFF" />
                      <SafeText style={styles.menuItemText}>Wish Activity</SafeText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={() => {
                        setShowMenu(false)
                        if (navigation) {
                          navigation.navigate('Trips')
                        }
                      }}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="airplane-outline" size={20} color="#FFFFFF" />
                      <SafeText style={styles.menuItemText}>Trips</SafeText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={() => {
                        setShowMenu(false)
                        if (navigation) {
                          navigation.navigate('Messages')
                        }
                      }}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="chatbubble-outline" size={20} color="#FFFFFF" />
                      <SafeText style={styles.menuItemText}>Messages</SafeText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.menuItem}
                      onPress={handleProfilePress}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="person-outline" size={20} color="#FFFFFF" />
                      <SafeText style={styles.menuItemText}>Profile</SafeText>
                    </TouchableOpacity>

                    <View style={styles.menuDivider} />

                    <TouchableOpacity
                      style={[styles.menuItem, styles.menuItemLogout]}
                      onPress={handleLogout}
                      {...(Platform.OS === 'web'
                        ? { 'data-button': 'true', className: 'clickable' }
                        : {})}
                    >
                      <Ionicons name="log-out-outline" size={20} color="#FF4444" />
                      <SafeText style={[styles.menuItemText, styles.menuItemTextLogout]}>
                        Logout
                      </SafeText>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          ) : null // Mobile uses bottom navigation, so hide profile button
        ) : Platform.OS === 'web' ? (
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => {
              // If navigation is available, try to navigate to Login
              // Otherwise, the auth state change will handle showing login screen
              if (navigation) {
                try {
                  navigation.navigate('Login')
                } catch (e) {
                  // Navigation will be handled by auth state in App.js
                  console.log('Navigation handled by auth state')
                }
              }
            }}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <SafeText style={styles.loginButtonText}>Sign In</SafeText>
          </TouchableOpacity>
        ) : null}

        {/* Overlay to close menu when clicking outside - Positioned below header */}
        {showMenu && Platform.OS === 'web' && (
          <View
            style={styles.overlay}
            onStartShouldSetResponder={() => true}
            onResponderGrant={() => {
              console.log('[AppHeader] Overlay clicked, closing menu')
              setShowMenu(false)
            }}
            {...(Platform.OS === 'web'
              ? {
                  onClick: e => {
                    const target = e.target
                    if (
                      target &&
                      (target.closest?.('[data-hamburger-button]') ||
                        target.closest?.('.hamburger-button') ||
                        target.closest?.('[data-menu-container]') ||
                        target.closest?.('[data-header-container]'))
                    ) {
                      e.stopPropagation()
                      return
                    }
                    console.log('[AppHeader] Overlay onClick, closing menu')
                    setShowMenu(false)
                  },
                }
              : {})}
          >
            {/** Fix Web Text Node Bug */}
            <View />
          </View>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#000000',
    ...(Platform.OS === 'web' && {
      // On web, SafeAreaView doesn't work the same way
      paddingTop: 0,
      pointerEvents: 'none', // Allow clicks to pass through to children
    }),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Platform.OS === 'web' ? spacing.lg : spacing.md,
    paddingVertical: Platform.OS === 'web' ? spacing.sm : spacing.xs,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    ...shadows.sm,
    position: 'relative',
    zIndex: 99999, // Very high z-index to stay on top
    maxWidth: '100%',
    width: '100%',
    ...(Platform.OS === 'web' && {
      position: 'fixed', // Use fixed instead of sticky for better control
      top: 0,
      left: 0,
      right: 0,
      zIndex: 99999, // Ensure it stays on top when scrolling - very high value
      elevation: 9999, // For Android/web compatibility
      pointerEvents: 'auto', // Ensure container can receive clicks
    }),
    ...(Platform.OS === 'ios' && {
      // Add extra padding on iOS to ensure it's below status bar
      paddingTop: spacing.sm,
    }),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0, // Allow text to shrink
  },
  logo: {
    fontSize: Platform.OS === 'web' ? 22 : 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    ...(Platform.OS === 'web' && {
      fontFamily: 'Inter, -apple-system, sans-serif',
    }),
  },
  rightSection: {
    position: 'relative',
    flexShrink: 0, // Prevent shrinking
    marginLeft: spacing.sm, // Add spacing from logo
    zIndex: 100000, // Higher than container to ensure menu is always visible
    ...(Platform.OS === 'web' && {
      zIndex: 100000,
      pointerEvents: 'auto', // Ensure section can receive clicks
    }),
  },
  hamburgerButton: {
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100003, // Highest z-index to ensure button is always clickable, above overlay and menu
    position: 'relative',
    ...(Platform.OS === 'web' && {
      pointerEvents: 'auto', // Ensure button is clickable
      cursor: 'default', // Regular cursor
      userSelect: 'none', // Prevent text selection
      WebkitUserSelect: 'none',
      MozUserSelect: 'none',
      msUserSelect: 'none',
      // Ensure it's above everything
      position: 'relative',
      // Force clickability
      touchAction: 'manipulation',
      WebkitTapHighlightColor: 'transparent',
      // Remove debug border now that it's working
      // borderWidth: 2,
      // borderColor: '#FF0000',
      // backgroundColor: 'rgba(255, 0, 0, 0.1)',
    }),
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  avatarText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  menuContainer: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: spacing.sm,
    zIndex: 100002, // Very high z-index to ensure menu is always visible, above overlay
    minWidth: 220,
    maxWidth: 300,
    ...(Platform.OS === 'web' && {
      // Ensure menu stays visible above all content
      elevation: 99999, // For Android/web compatibility
      pointerEvents: 'auto', // Ensure menu is clickable
      // Make sure it's visible
      display: 'block',
      visibility: 'visible',
      opacity: 1,
      zIndex: 100002, // Explicitly set for web
    }),
  },
  menu: {
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.md,
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  menuAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuAvatarText: {
    ...typography.h5,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  menuUserInfo: {
    flex: 1,
  },
  menuUserName: {
    ...typography.body,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  menuUserEmail: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
    fontSize: 13,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
    minHeight: 48,
  },
  menuItemLogout: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: spacing.xs,
  },
  menuItemText: {
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 15,
  },
  menuItemTextLogout: {
    color: '#FF4444',
    fontWeight: '600',
  },
  loginButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    ...shadows.sm,
  },
  loginButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)', // Slight darkening to show overlay
    zIndex: 10000, // Below menu (10002) and button (10003) but above page content
    ...(Platform.OS === 'web' && {
      // On web, position overlay to start below header (approximately 70px)
      // This prevents the overlay from blocking the hamburger button
      top: 70, // Start overlay below header
      pointerEvents: 'auto',
    }),
    ...(Platform.OS !== 'web' && {
      position: 'absolute',
    }),
  },
})

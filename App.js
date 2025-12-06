import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import React, { useEffect, useState } from 'react'
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

// Legacy - can be removed later
import ExpoDevMenuHandler from './src/components/ExpoDevMenuHandler'
import OnboardingWrapper from './src/components/OnboardingWrapper'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import ThemeProvider from './src/providers/ThemeProvider'
import MotionProvider from './src/providers/MotionProvider'
import { MotionProvider as CoreMotionProvider } from './src/motion/MotionProvider'
import { WallpaperProvider } from './src/wallpaper/WallpaperProvider'
import { collectWallpaperContext } from './src/wallpaper/wallpaperContextService'
// A13 Part 4: Motion tokens for consistent animations
import { Motion } from './src/motion/motionTokens'
// Import screens (keeping eager imports for React Navigation compatibility)
// React Navigation doesn't support React.lazy directly, but Metro bundler will code-split automatically
import AddActivityScreen from './src/screens/AddActivityScreen'
import CreateTripScreen from './src/screens/CreateTripScreen'
import DiscoverScreen from './src/screens/DiscoverScreen'
import HomeScreenNew from './src/screens/HomeScreenNew'
import ItineraryScreen from './src/screens/ItineraryScreen'
import ItineraryScreenA3 from './src/screens/ItineraryScreenA3'
import LoginScreen from './src/screens/LoginScreen'
import MessagesScreen from './src/screens/MessagesScreen'
import HomeScreenA2 from './src/screens/HomeScreenA2'
import ProfileScreen from './src/screens/ProfileScreen'
import SignUpScreen from './src/screens/SignUpScreen'
import TravelHomePage from './src/screens/TravelHomePage'
import TripDetailScreen from './src/screens/TripDetailScreen'
import TripsScreen from './src/screens/TripsScreen'
import WishlistScreen from './src/screens/WishlistScreen'
import CinematicFeedScreen from './src/screens/CinematicFeedScreen'
import { initializeNotifications } from './src/services/notificationService'
import { initSmartCursor } from './src/utils/cursorStyles'

const Stack = createNativeStackNavigator()

// A13 Part 4: Direction-aware navigation configurations
const fade = {
  animation: "fade",
  animationDuration: Motion.durations.fast,
}

const slideLeft = {
  animation: "slide_from_right",
  animationDuration: Motion.durations.medium,
}

const slideRight = {
  animation: "slide_from_left",
  animationDuration: Motion.durations.medium,
}

// Main App Navigator (protected routes)
function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => {
        const isBack = route?.params?.navDirection === "back"
        const isModal = route?.params?.modal === true

        // A13 Part 4: Direction-aware navigation
        let animationConfig = slideLeft // default forward
        
        if (isModal) {
          animationConfig = fade
        } else if (isBack) {
          animationConfig = slideRight
        }

        return {
          headerStyle: {
            backgroundColor: '#4A90E2',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          // A13 Part 4: Direction-aware transitions
          ...animationConfig,
          // A13 Part 4: Gesture-based back navigation
          gestureEnabled: true,
          gestureDirection: "horizontal",
        }
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreenA2}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HomeOld"
        component={HomeScreenNew}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TravelHome"
        component={TravelHomePage}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Discover' }}
      />
      <Stack.Screen
        name="Itinerary"
        component={ItineraryScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ItineraryA3"
        component={ItineraryScreenA3}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Trips"
        component={TripsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TripDetail"
        component={TripDetailScreen}
        options={{ title: 'Trip Details' }}
      />
      <Stack.Screen
        name="CreateTrip"
        component={CreateTripScreen}
        options={{ title: 'Create New Trip' }}
      />
      <Stack.Screen
        name="AddActivity"
        component={AddActivityScreen}
        options={{ title: 'Add Activity' }}
      />
      <Stack.Screen
        name="CinematicFeed"
        component={CinematicFeedScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )
}

// Auth Navigator (login/signup)
function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  )
}

// Root Navigator (switches between auth and app)
function RootNavigator() {
  const { user, loading } = useAuth()
  const [wallpaperCtx, setWallpaperCtx] = useState(null)

  // Collect wallpaper context from real data (non-blocking)
  useEffect(() => {
    // Set fallback immediately for faster initial render
        const hour = new Date().getHours()
        let timeOfDay = "afternoon"
        if (hour >= 22 || hour <= 6) timeOfDay = "night"
        else if (hour >= 7 && hour <= 11) timeOfDay = "morning"
        else if (hour >= 12 && hour <= 17) timeOfDay = "afternoon"
        else if (hour >= 18 && hour <= 21) timeOfDay = "evening"
        
        setWallpaperCtx({ timeOfDay, weather: null, tripType: null, destination: null, signal: null })
    
    // Then fetch real context asynchronously (non-blocking)
    if (user?.id) {
      // Use setTimeout to defer heavy operation
      const timeoutId = setTimeout(() => {
        // Wrap in promise to handle errors gracefully
        Promise.resolve()
          .then(async () => {
            try {
              const ctx = await collectWallpaperContext(user.id)
              if (ctx) {
                setWallpaperCtx(ctx)
      }
            } catch (error) {
              // Silently fail - fallback already set
              // Don't log on Android to avoid console spam
              if (__DEV__) {
                console.warn('Wallpaper context collection failed:', error?.message || error)
              }
            }
          })
          .catch(() => {
            // Double catch to ensure no unhandled rejections
          })
      }, 100) // Small delay to not block initial render
      
      return () => clearTimeout(timeoutId)
    }
  }, [user])

  // Debug logging
  React.useEffect(() => {
    console.log('🔍 RootNavigator - Auth state:', {
      hasUser: !!user,
      loading,
      userEmail: user?.email,
    })
  }, [user, loading])

  if (loading) {
    console.log('⏳ RootNavigator - Still loading...')
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    )
  }

  console.log('🎯 RootNavigator - Rendering:', user ? 'AppNavigator' : 'AuthNavigator')

  return (
    <WallpaperProvider context={wallpaperCtx || {}}>
      <NavigationContainer>
        <StatusBar style="auto" />
        {user ? <AppNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </WallpaperProvider>
  )
}

// Main App Component with AuthProvider
export default function App() {
  // Handle Reanimated/Worklets errors gracefully (Development Client)
  useEffect(() => {
    // Set up error handler early to catch Worklets errors and prevent crashes
    const errorHandler = (error) => {
      if (!error) return false;
      
      const errorString = error?.toString() || error?.message || String(error) || ''
      if (
        errorString.includes('WorkletsError') ||
        errorString.includes('Mismatch between JavaScript part and native part') ||
        errorString.includes('Accelerometer') ||
        errorString.includes('addListener')
      ) {
        if (__DEV__) {
        console.warn(
            '⚠️ Native module error (handled gracefully):',
            errorString.substring(0, 100)
        )
        }
        return true // Error handled - prevent crash
      }
      return false
    }

    // Override console.error to catch and handle errors
    const originalError = console.error
    console.error = (...args) => {
      const errorMsg = args[0]?.toString() || ''
      if (
        errorMsg.includes('WorkletsError') ||
        errorMsg.includes('Mismatch between JavaScript part and native part') ||
        errorMsg.includes('Accelerometer') ||
        errorMsg.includes('addListener')
      ) {
        if (__DEV__) {
          console.warn('⚠️ Native module error (suppressed):', errorMsg.substring(0, 100))
        }
        return // Suppress the error to prevent crash
      }
      originalError.apply(console, args)
    }

    // Set up global error handler to catch unhandled errors
    if (typeof ErrorUtils !== 'undefined') {
      const originalHandler = ErrorUtils.getGlobalHandler()
      ErrorUtils.setGlobalHandler((error, isFatal) => {
        if (errorHandler(error)) {
          // Error was handled - don't crash
          return
        }
        // Only call original handler if error wasn't handled
        if (originalHandler) {
          originalHandler(error, isFatal)
        }
      })
    }

    // Also catch unhandled promise rejections
    if (typeof global !== 'undefined' && !global.__unhandledRejectionHandler) {
      global.__unhandledRejectionHandler = true
      const originalUnhandledRejection = global.onunhandledrejection
      global.onunhandledrejection = (event) => {
        if (errorHandler(event?.reason || event)) {
          event.preventDefault?.()
          return false
        }
        if (originalUnhandledRejection) {
          return originalUnhandledRejection(event)
        }
      }
    }

    return () => {
      console.error = originalError
    }
  }, [])

  // Initialize push notifications on app start (only on native, not web)
  useEffect(() => {
    // Only initialize on native platforms, and handle errors gracefully
    if (Platform.OS !== 'web') {
      initializeNotifications().catch(error => {
        // Silently handle notification errors - they're not critical for app functionality
        console.warn(
          '⚠️ Notifications not available (this is OK):',
          error.message || error
        )
      })
    }
  }, [])

  // Initialize smart cursor system for web
  useEffect(() => {
    if (typeof window !== 'undefined' && window.document) {
      initSmartCursor()
    }
  }, [])

  // Note: Expo development menu is available in Development Client
  // It provides dev tools and debugging capabilities

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <CoreMotionProvider>
        <ThemeProvider>
          <MotionProvider>
            <AuthProvider>
              <ExpoDevMenuHandler />
              <OnboardingWrapper>
                <RootNavigator />
              </OnboardingWrapper>
            </AuthProvider>
          </MotionProvider>
        </ThemeProvider>
      </CoreMotionProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
})

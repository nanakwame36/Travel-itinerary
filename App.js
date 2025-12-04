import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import React, { useEffect } from 'react'
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

// Legacy - can be removed later
import ExpoDevMenuHandler from './src/components/ExpoDevMenuHandler'
import OnboardingWrapper from './src/components/OnboardingWrapper'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import ThemeProvider from './src/providers/ThemeProvider'
import MotionProvider from './src/providers/MotionProvider'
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
import { initializeNotifications } from './src/services/notificationService'
import { initSmartCursor } from './src/utils/cursorStyles'

const Stack = createNativeStackNavigator()

// Main App Navigator (protected routes)
function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4A90E2',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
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
    <NavigationContainer>
      <StatusBar style="auto" />
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  )
}

// Main App Component with AuthProvider
export default function App() {
  // Handle Reanimated/Worklets errors gracefully (Expo Go compatibility)
  useEffect(() => {
    // Set up error handler early to catch Worklets errors
    const errorHandler = (error) => {
      const errorString = error?.toString() || error?.message || ''
      if (
        errorString.includes('WorkletsError') ||
        errorString.includes('Mismatch between JavaScript part and native part')
      ) {
        console.warn(
          '⚠️ Reanimated Worklets version mismatch (expected with Expo Go)',
          '\n💡 Animations may be limited. For full functionality, use a development build.',
          '\n📖 See docs/REANIMATED_EXPO_GO.md for details.'
        )
        return true // Error handled
      }
      return false
    }

    // Override console.error to catch Worklets errors
    const originalError = console.error
    console.error = (...args) => {
      const errorMsg = args[0]?.toString() || ''
      if (
        errorMsg.includes('WorkletsError') ||
        errorMsg.includes('Mismatch between JavaScript part and native part')
      ) {
        console.warn(
          '⚠️ Reanimated Worklets version mismatch (expected with Expo Go)',
          '\n💡 Animations may be limited. For full functionality, use a development build.',
          '\n📖 See docs/REANIMATED_EXPO_GO.md for details.'
        )
        return // Suppress the error
      }
      originalError.apply(console, args)
    }

    // Also set up global error handler
    if (typeof ErrorUtils !== 'undefined') {
      const originalHandler = ErrorUtils.getGlobalHandler()
      ErrorUtils.setGlobalHandler((error, isFatal) => {
        if (!errorHandler(error)) {
          originalHandler(error, isFatal)
        }
      })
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

  // Note: Expo development menu banner is controlled by Expo Go
  // It typically auto-dismisses after a few seconds or when user taps it
  // If it persists, user can tap the banner to dismiss it
  // We ensure our UI doesn't conflict with it by proper z-index management

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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

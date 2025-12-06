// src/hooks/useAdaptiveMotion.js
// A13 Part 7.1 - Adaptive Motion AI

import { useEffect, useState, useContext } from "react"
import { Appearance, AppState, Platform } from "react-native"
import { MotionContext } from "../providers/MotionProvider"

// Conditional imports for native modules
let Battery, Location;
try {
  if (Platform.OS !== 'web') {
    Battery = require("expo-battery");
    Location = require("expo-location");
  }
} catch (error) {
  // Modules not available
}

export default function useAdaptiveMotion() {
  const context = useContext(MotionContext)
  const [adaptiveState, setAdaptiveState] = useState({
    theme: "day",
    battery: 100,
    speed: 0,
    sessionTime: 0,
    engagementMode: "normal",
  })

  useEffect(() => {
    let sessionStart = Date.now()
    let locationSubscription = null
    let batterySubscription = null
    let interval = null

    // Time of day → dynamic theme
    const updateTheme = () => {
      const hour = new Date().getHours()
      const theme = hour < 7 || hour > 20 ? "night" : "day"
      setAdaptiveState(prev => ({ ...prev, theme }))
    }

    updateTheme()
    const themeInterval = setInterval(updateTheme, 60000) // Update every minute

    // Battery level (native only)
    if (Battery && Platform.OS !== 'web') {
      Battery.getBatteryLevelAsync()
        .then((level) => {
          setAdaptiveState(prev => ({ ...prev, battery: Math.round(level * 100) }))
        })
        .catch(() => {
          // Battery API not available
        })

      // Watch battery changes
      if (Battery.addBatteryLevelListener) {
        batterySubscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
          setAdaptiveState(prev => ({ ...prev, battery: Math.round(batteryLevel * 100) }))
        })
      }
    }

    // GPS speed detection (native only)
    const startLocationWatch = async () => {
      if (!Location || Platform.OS === 'web') return

      try {
        const { status } = await Location.requestForegroundPermissionsAsync()
        if (status !== "granted") return

        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 10,
          },
          (loc) => {
            const speed = loc?.coords?.speed || 0
            setAdaptiveState(prev => ({ ...prev, speed: speed * 3.6 })) // Convert m/s to km/h
          }
        )
      } catch (error) {
        // Location not available or permission denied
        console.warn("Location tracking not available:", error.message)
      }
    }

    startLocationWatch()

    // Session duration + engagement
    interval = setInterval(() => {
      const duration = Math.floor((Date.now() - sessionStart) / 1000)

      setAdaptiveState(prev => {
        const engagementMode =
          duration > 900 ? "fatigue" :
          prev.speed > 5 ? "traveling" :
          "normal"

        return {
          ...prev,
          sessionTime: duration,
          engagementMode,
        }
      })
    }, 5000)

    // Cleanup
    return () => {
      clearInterval(themeInterval)
      clearInterval(interval)
      if (locationSubscription && locationSubscription.remove) {
        locationSubscription.remove()
      }
      if (batterySubscription && batterySubscription.remove) {
        batterySubscription.remove()
      }
    }
  }, [])

  // Merge context with adaptive state
  const baseProfile = context || {
    mood: "balanced",
    motionProfile: {
      parallax: 0.8,
      animationSpeed: 1,
      glowIntensity: 1,
    },
  }

  // Calculate adaptive animation speed
  const getAnimationSpeed = () => {
    if (adaptiveState.engagementMode === "traveling") return 0.6
    if (adaptiveState.engagementMode === "fatigue") return 1.4
    if (adaptiveState.battery < 20) return 1.2 // Slow down on low battery
    return 1.0
  }

  // Calculate adaptive theme colors
  const getThemeColors = () => {
    if (adaptiveState.theme === "night") {
      return {
        backgroundColor: "#0D0D0D",
        textColor: "#FFFFFF",
        accentColor: "#4A90E2",
      }
    }
    if (adaptiveState.battery < 20) {
      return {
        backgroundColor: "#331111",
        textColor: "#FFFFFF",
        accentColor: "#FF4444",
      }
    }
    return {
      backgroundColor: "#FFFFFF",
      textColor: "#000000",
      accentColor: "#4A90E2",
    }
  }

  return {
    ...baseProfile,
    adaptive: {
      ...adaptiveState,
      animationSpeed: getAnimationSpeed(),
      themeColors: getThemeColors(),
    },
  }
}



import React, { createContext, useState, useEffect, useRef } from "react"
import { computeMood } from "../engine/moodEngine"

export const MotionContext = createContext()

export default function MotionProvider({ children, signals = [], itinerary = [] }) {
  const [mood, setMood] = useState("balanced")
  const [motionProfile, setMotionProfile] = useState(() => getMotionProfile("balanced"))
  
  // Use refs to track previous values and prevent infinite loops
  const prevSignalsRef = useRef(JSON.stringify(signals))
  const prevItineraryRef = useRef(JSON.stringify(itinerary))

  useEffect(() => {
    // Only update if signals or itinerary actually changed (deep comparison)
    const signalsStr = JSON.stringify(signals)
    const itineraryStr = JSON.stringify(itinerary)
    
    // Skip if values haven't changed
    if (prevSignalsRef.current === signalsStr && prevItineraryRef.current === itineraryStr) {
      return // No change, skip update
    }
    
    // Update refs with new values
    prevSignalsRef.current = signalsStr
    prevItineraryRef.current = itineraryStr
    
    try {
      const hour = new Date().getHours()
      const signalsArray = Array.isArray(signals) ? signals : []
      const itineraryArray = Array.isArray(itinerary) ? itinerary : []

      const moodResult = computeMood({
        signals: signalsArray,
        itinerary: itineraryArray,
        hour,
        weather: "clear", // We'll patch in real weather next phase
      })

      setMood(prevMood => {
        // Only update if mood actually changed
        if (prevMood === moodResult) return prevMood
        return moodResult || "balanced"
      })
      
      const profile = getMotionProfile(moodResult || "balanced")
      setMotionProfile(prevProfile => {
        const newProfile = {
          parallax: typeof profile.parallax === 'number' ? profile.parallax : 0.8,
          animationSpeed: typeof profile.animationSpeed === 'number' ? Math.max(0.1, profile.animationSpeed) : 1,
          glowIntensity: typeof profile.glowIntensity === 'number' ? profile.glowIntensity : 1,
        }
        // Only update if profile actually changed
        if (
          prevProfile.parallax === newProfile.parallax &&
          prevProfile.animationSpeed === newProfile.animationSpeed &&
          prevProfile.glowIntensity === newProfile.glowIntensity
        ) {
          return prevProfile
        }
        return newProfile
      })
    } catch (error) {
      console.warn('[MotionProvider] Error computing mood:', error)
      // Fallback to balanced profile
      setMood("balanced")
      setMotionProfile(getMotionProfile("balanced"))
    }
  }, [signals, itinerary]) // Include in deps, but we check for actual changes inside

  // Ensure motionProfile is always valid
  const safeMotionProfile = {
    parallax: motionProfile?.parallax || 0.8,
    animationSpeed: motionProfile?.animationSpeed || 1,
    glowIntensity: motionProfile?.glowIntensity || 1,
  }

  return (
    <MotionContext.Provider value={{ mood, motionProfile: safeMotionProfile }}>
      {children}
    </MotionContext.Provider>
  )
}

function getMotionProfile(mood) {
  switch (mood) {
    case "night-calm":
      return {
        parallax: 0.3,
        animationSpeed: 0.7,
        glowIntensity: 1.2,
      }
    case "weather-alert":
      return {
        parallax: 0.2,
        animationSpeed: 0.6,
        glowIntensity: 0.6,
      }
    case "overloaded":
      return {
        parallax: 0.4,
        animationSpeed: 0.5,
        glowIntensity: 0.5,
      }
    case "adventurous":
      return {
        parallax: 1.1,
        animationSpeed: 1.4,
        glowIntensity: 1.4,
      }
    case "sunny-bright":
      return {
        parallax: 0.9,
        animationSpeed: 1.3,
        glowIntensity: 1.1,
      }
    case "travel-stress":
      return {
        parallax: 0.3,
        animationSpeed: 0.8,
        glowIntensity: 0.8,
      }
    case "hungry":
      return {
        parallax: 0.5,
        animationSpeed: 0.9,
        glowIntensity: 0.9,
      }
    case "chilled":
      return {
        parallax: 0.6,
        animationSpeed: 0.8,
        glowIntensity: 1.0,
      }
    case "morning-fresh":
      return {
        parallax: 0.8,
        animationSpeed: 1.1,
        glowIntensity: 1.0,
      }
    case "day-active":
      return {
        parallax: 0.9,
        animationSpeed: 1.2,
        glowIntensity: 1.1,
      }
    case "sunset-warm":
      return {
        parallax: 0.7,
        animationSpeed: 1.0,
        glowIntensity: 1.2,
      }
    default:
      return {
        parallax: 0.8,
        animationSpeed: 1,
        glowIntensity: 1,
      }
  }
}


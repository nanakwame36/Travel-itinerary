// src/wallpaper/wallpaperContextService.js

import * as Location from "expo-location";
import { getSignals } from "../api/adaptive"; 
import { getCurrentWeather } from "../api/weather"; 
import { getUserTrips } from "../api/trips"; 

export async function collectWallpaperContext(userId) {
  let timeOfDay = getTimeOfDay();
  let weather = null;
  let tripType = null;
  let destination = null;
  let signal = null;

  try {
    // 1️⃣ Get current trip (with timeout and error handling)
    if (userId) {
      try {
        const trips = await Promise.race([
          getUserTrips(userId),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 5000)
          )
        ]).catch(() => null);
        
      const trip = trips?.[0] || null; // Get most recent trip
      if (trip) {
        tripType = trip.trip_type;
        destination = trip.destination;
      }
      } catch (error) {
        // Silently fail - network errors shouldn't break the app
        if (__DEV__) {
          console.warn('[WallpaperContext] Failed to get trips:', error?.message);
        }
      }
    }

    // 2️⃣ Get adaptive signals (active only) - only if we have a trip
    if (userId && destination) {
      try {
        const trips = await Promise.race([
          getUserTrips(userId),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 5000)
          )
        ]).catch(() => null);
        
      const trip = trips?.[0];
      if (trip?.id) {
          const signals = await Promise.race([
            getSignals(trip.id, 'pending'),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Timeout')), 3000)
            )
          ]).catch(() => []);
        signal = signals?.[0] || null; // strongest signal wins
      }
      } catch (error) {
        // Silently fail - network errors shouldn't break the app
        if (__DEV__) {
          console.warn('[WallpaperContext] Failed to get signals:', error?.message);
        }
      }
    }

    // 3️⃣ Get location weather (fails silently with timeout)
    try {
      const { coords } = await Promise.race([
        Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Low,
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Location timeout')), 3000)
        )
      ]).catch(() => ({ coords: null }));
      
      if (coords) {
        const weatherData = await Promise.race([
          getCurrentWeather(coords.latitude, coords.longitude),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Weather timeout')), 3000)
          )
        ]).catch(() => null);
        
        // Extract weather condition from various possible formats
        weather = weatherData?.condition 
          || weatherData?.weather?.[0]?.main?.toLowerCase()
          || weatherData?.main?.toLowerCase()
          || weatherData?.description?.toLowerCase()
          || null;
      }
    } catch (locError) {
      // Location permission denied or unavailable - silently fail
      if (__DEV__) {
        console.warn("[WallpaperContext] Location unavailable:", locError?.message);
      }
    }

  } catch (error) {
    console.warn("[WallpaperContext] Failed to load context:", error);
  }

  return {
    timeOfDay,
    weather: weather || null,
    tripType,
    destination,
    signal,
  };
}

// Helper
function getTimeOfDay() {
  const hr = new Date().getHours();
  if (hr < 6) return "night";
  if (hr < 11) return "morning";
  if (hr < 17) return "afternoon";
  if (hr < 20) return "evening";
  return "night";
}


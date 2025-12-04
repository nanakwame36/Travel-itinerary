import { API_BASE_URL } from '../utils/apiConfig'
import { fetchWithCache, addCacheBuster, clearCache } from '../utils/cacheUtils'

/**
 * Get user trips (with caching)
 */
export const getUserTrips = async (userId, options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/trips/user/${userId}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'trips'
    )

    return result.data
  } catch (error) {
    console.error('Get user trips error:', error)
    throw error
  }
}

/**
 * Create a new trip (clears cache after creation)
 */
export const createTrip = async tripData => {
  try {
    const response = await fetch(`${API_BASE_URL}/trips`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
      body: JSON.stringify(tripData),
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    const result = await response.json()

    // Clear trips cache after creating new trip
    if (tripData.userId) {
      await clearCache(`fetch_${API_BASE_URL}/trips/user/${tripData.userId}`)
    }

    return result
  } catch (error) {
    console.error('Create trip error:', error)
    throw error
  }
}

/**
 * Update a trip (clears cache after update)
 */
export const updateTrip = async (tripId, tripData) => {
  try {
    const response = await fetch(
      addCacheBuster(`${API_BASE_URL}/trips/${tripId}`, true),
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
        body: JSON.stringify(tripData),
      }
    )

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    const result = await response.json()

    // Clear related caches
    await clearCache(`fetch_${API_BASE_URL}/trips/${tripId}`)
    if (tripData.userId) {
      await clearCache(`fetch_${API_BASE_URL}/trips/user/${tripData.userId}`)
    }

    return result
  } catch (error) {
    console.error('Update trip error:', error)
    throw error
  }
}

/**
 * Delete a trip
 */
export const deleteTrip = async tripId => {
  try {
    const response = await fetch(`${API_BASE_URL}/trips/${tripId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Delete trip error:', error)
    throw error
  }
}

/**
 * Generate AI-powered itinerary
 */
export const generateItinerary = async requirements => {
  try {
    const response = await fetch(`${API_BASE_URL}/trips/generate-itinerary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requirements),
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Generate itinerary error:', error)
    throw error
  }
}

/**
 * Get trip by ID with full details (with caching)
 */
export const getTripById = async (tripId, options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/trips/${tripId}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'trips'
    )

    return result.data
  } catch (error) {
    console.error('Get trip error:', error)
    throw error
  }
}

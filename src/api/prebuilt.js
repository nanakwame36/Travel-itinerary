import { API_BASE_URL } from '../utils/apiConfig'

/**
 * Get prebuilt itineraries
 */
export const getPrebuiltItineraries = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/prebuilt`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get prebuilt itineraries error:', error)
    throw error
  }
}

/**
 * Generate AI itinerary
 */
export const generateItinerary = async (city, days, preferences = []) => {
  try {
    const response = await fetch(`${API_BASE_URL}/prebuilt/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        city,
        days,
        preferences,
      }),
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

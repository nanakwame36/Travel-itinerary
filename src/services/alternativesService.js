import { API_BASE_URL } from '../utils/apiConfig'
import { getQuickSuggestions } from '../api/destinations'

/**
 * Fetch Yelp alternatives for an activity
 * @param {Object} activity - Activity object with location
 * @param {string} destination - Destination name (optional, for fallback)
 * @returns {Promise<Array>} Array of alternative activities
 */
export async function fetchYelpAlternatives(activity, destination = null) {
  try {
    if (!activity?.location) {
      return []
    }

    const location = activity.location
    const lat = location.lat || location.latitude
    const lon = location.lon || location.longitude

    if (!lat || !lon) {
      return []
    }

    // Use the quick suggestions endpoint which aggregates all sources
    const destName = destination || activity.title || 'Location'
    const suggestions = await getQuickSuggestions(destName, lat, lon, 'leisure')

    // Filter for Yelp sources and return
    return (suggestions.topActivities || [])
      .filter(item => item.source === 'yelp')
      .map(item => ({
        title: item.name,
        category: item.category || 'Restaurant',
        image: item.image,
        rating: item.rating,
        distance: item.distance || 0,
        location: { lat: item.lat || lat, lon: item.lon || lon },
        source: 'yelp',
      }))
  } catch (error) {
    console.error('Error fetching Yelp alternatives:', error)
    return []
  }
}

/**
 * Fetch OpenTripMap alternatives for an activity
 * @param {Object} activity - Activity object with location
 * @param {string} destination - Destination name (optional, for fallback)
 * @returns {Promise<Array>} Array of alternative activities
 */
export async function fetchOTMAlternatives(activity, destination = null) {
  try {
    if (!activity?.location) {
      return []
    }

    const location = activity.location
    const lat = location.lat || location.latitude
    const lon = location.lon || location.longitude

    if (!lat || !lon) {
      return []
    }

    // Use the quick suggestions endpoint which aggregates all sources
    const destName = destination || activity.title || 'Location'
    const suggestions = await getQuickSuggestions(destName, lat, lon, 'leisure')

    // Filter for OpenTripMap sources and return
    return (suggestions.topActivities || [])
      .filter(item => item.source === 'opentripmap' || item.source === 'otm')
      .map(item => ({
        title: item.name,
        category: item.category || 'Attraction',
        image: item.image,
        rating: item.rating,
        distance: item.distance || 0,
        location: { lat: item.lat || lat, lon: item.lon || lon },
        source: 'otm',
      }))
  } catch (error) {
    console.error('Error fetching OTM alternatives:', error)
    return []
  }
}

/**
 * Fetch Eventbrite alternatives for an activity
 * @param {Object} activity - Activity object with location
 * @param {string} destination - Destination name (optional, for fallback)
 * @returns {Promise<Array>} Array of alternative activities
 */
export async function fetchEventAlternatives(activity, destination = null) {
  try {
    if (!activity?.location) {
      return []
    }

    const location = activity.location
    const lat = location.lat || location.latitude
    const lon = location.lon || location.longitude

    if (!lat || !lon) {
      return []
    }

    // Use the quick suggestions endpoint which aggregates all sources
    const destName = destination || activity.title || 'Location'
    const suggestions = await getQuickSuggestions(destName, lat, lon, 'leisure')

    // Filter for Eventbrite sources and return
    return (suggestions.topActivities || [])
      .filter(item => item.source === 'eventbrite')
      .map(item => ({
        title: item.name,
        category: item.category || 'Event',
        image: item.image,
        rating: item.rating,
        distance: item.distance || 0,
        location: { lat: item.lat || lat, lon: item.lon || lon },
        source: 'eventbrite',
        eventDate: item.eventDate,
        bookingUrl: item.bookingUrl || item.website,
      }))
  } catch (error) {
    console.error('Error fetching Eventbrite alternatives:', error)
    return []
  }
}


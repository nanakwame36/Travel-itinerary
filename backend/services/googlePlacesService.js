const axios = require('axios')

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY || ''
const GOOGLE_PLACES_BASE_URL = 'https://maps.googleapis.com/maps/api/place'

/**
 * Google Places API Service
 * Provides rich activity data with ratings, photos, reviews, and real-time info
 */
class GooglePlacesService {
  /**
   * Search for places near a location
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {string} tripType - Trip type: 'leisure', 'business', 'adventure', 'romantic'
   * @param {number} radius - Search radius in meters (default 5000 = 5km)
   * @returns {Promise<Array>} Array of places with rich data
   */
  async searchNearby(lat, lon, tripType = 'leisure', radius = 5000) {
    try {
      if (!GOOGLE_PLACES_API_KEY) {
        console.warn('Google Places API key not configured')
        return []
      }

      // Map trip type to Google Places types
      const typeMap = {
        leisure: [
          'tourist_attraction',
          'amusement_park',
          'museum',
          'shopping_mall',
          'restaurant',
          'cafe',
        ],
        business: ['restaurant', 'cafe', 'lodging', 'point_of_interest'],
        adventure: ['park', 'campground', 'gym', 'stadium', 'amusement_park', 'zoo'],
        romantic: ['restaurant', 'park', 'art_gallery', 'museum', 'spa'],
      }

      const types = typeMap[tripType] || typeMap.leisure
      const allPlaces = []

      // Search for each type
      for (const type of types.slice(0, 3)) {
        // Limit to 3 types to avoid too many requests
        try {
          const places = await this.searchByType(lat, lon, type, radius)
          allPlaces.push(...places)
        } catch (error) {
          console.warn(`Google Places search failed for type ${type}:`, error.message)
        }
      }

      // Remove duplicates and sort by rating
      const uniquePlaces = this.deduplicatePlaces(allPlaces)
      return uniquePlaces.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 15) // Return top 15
    } catch (error) {
      console.error('Google Places searchNearby error:', error)
      return []
    }
  }

  /**
   * Search places by type
   */
  async searchByType(lat, lon, type, radius) {
    try {
      const response = await axios.get(`${GOOGLE_PLACES_BASE_URL}/nearbysearch/json`, {
        params: {
          location: `${lat},${lon}`,
          radius,
          type,
          key: GOOGLE_PLACES_API_KEY,
        },
        timeout: 5000,
      })

      if (response.data && response.data.results) {
        // Get detailed info for top results (includes photos, reviews)
        const topResults = response.data.results.slice(0, 5)
        const detailedPlaces = await Promise.allSettled(
          topResults.map(place => this.getPlaceDetails(place.place_id))
        )

        return detailedPlaces
          .filter(result => result.status === 'fulfilled' && result.value)
          .map(result => result.value)
      }

      return []
    } catch (error) {
      console.error('Google Places searchByType error:', error.message)
      return []
    }
  }

  /**
   * Get detailed place information
   */
  async getPlaceDetails(placeId) {
    try {
      const response = await axios.get(`${GOOGLE_PLACES_BASE_URL}/details/json`, {
        params: {
          place_id: placeId,
          fields:
            'name,rating,user_ratings_total,photos,reviews,types,formatted_address,opening_hours,price_level,website',
          key: GOOGLE_PLACES_API_KEY,
        },
        timeout: 5000,
      })

      if (response.data && response.data.result) {
        const place = response.data.result

        // Get photo URL
        let photoUrl = null
        if (place.photos && place.photos.length > 0) {
          photoUrl = this.getPhotoUrl(place.photos[0].photo_reference, 400)
        }

        // Get category from types
        const category = this.mapGoogleTypeToCategory(place.types || [])

        return {
          id: placeId,
          name: place.name,
          rating: place.rating || null,
          reviewCount: place.user_ratings_total || 0,
          category,
          description: place.formatted_address || '',
          image: photoUrl,
          address: place.formatted_address || '',
          website: place.website || null,
          priceLevel: place.price_level || null,
          openingHours: place.opening_hours?.weekday_text || null,
          reviews:
            place.reviews?.slice(0, 2).map(r => ({
              author: r.author_name,
              rating: r.rating,
              text: r.text.substring(0, 150),
            })) || [],
          source: 'google_places',
        }
      }

      return null
    } catch (error) {
      console.error('Google Places getPlaceDetails error:', error.message)
      return null
    }
  }

  /**
   * Get photo URL from photo reference
   */
  getPhotoUrl(photoReference, maxWidth = 400) {
    if (!photoReference) return null
    return `${GOOGLE_PLACES_BASE_URL}/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`
  }

  /**
   * Map Google Places types to activity categories
   */
  mapGoogleTypeToCategory(types) {
    const typeStr = types.join(' ').toLowerCase()

    if (typeStr.includes('museum') || typeStr.includes('art_gallery')) return 'Culture'
    if (typeStr.includes('park') || typeStr.includes('natural')) return 'Nature'
    if (
      typeStr.includes('restaurant') ||
      typeStr.includes('cafe') ||
      typeStr.includes('food')
    )
      return 'Dining'
    if (typeStr.includes('shopping') || typeStr.includes('store')) return 'Shopping'
    if (typeStr.includes('amusement') || typeStr.includes('entertainment'))
      return 'Entertainment'
    if (typeStr.includes('gym') || typeStr.includes('sport')) return 'Sports'
    if (typeStr.includes('spa') || typeStr.includes('beauty')) return 'Wellness'
    if (typeStr.includes('lodging') || typeStr.includes('hotel')) return 'Hotels'

    return 'Sightseeing'
  }

  /**
   * Remove duplicate places
   */
  deduplicatePlaces(places) {
    const seen = new Set()
    return places.filter(place => {
      if (seen.has(place.id)) return false
      seen.add(place.id)
      return true
    })
  }
}

module.exports = new GooglePlacesService()

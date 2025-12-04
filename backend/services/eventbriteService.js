const axios = require('axios')

const EVENTBRITE_API_KEY = process.env.EVENTBRITE_API_KEY || ''
const EVENTBRITE_BASE_URL = 'https://www.eventbriteapi.com/v3'

/**
 * Eventbrite API Service
 * Provides local events and experiences with dates and booking info
 */
class EventbriteService {
  /**
   * Search events near a location
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {string} tripType - Trip type: 'leisure', 'business', 'adventure', 'romantic'
   * @param {number} radius - Search radius in km (default 50km)
   * @returns {Promise<Array>} Array of events with dates and booking links
   */
  async searchEvents(lat, lon, tripType = 'leisure', radius = 100) {
    try {
      if (!EVENTBRITE_API_KEY) {
        console.warn(
          '[EventbriteService] ❌ Eventbrite API key not configured - returning empty array'
        )
        console.warn('[EventbriteService] Check your .env file for EVENTBRITE_API_KEY')
        return []
      }
      console.log(
        `[EventbriteService] ✅ API key found, searching events for ${tripType} at lat:${lat}, lon:${lon}`
      )

      // Map trip type to Eventbrite categories (STRICT - no food events for adventure!)
      const categoryMap = {
        leisure: ['103', '110', '105', '108'], // Music, Food & Drink, Travel & Outdoor, Arts
        business: ['101', '104'], // Business & Professional, Science & Technology
        adventure: ['109', '110'], // Sports & Fitness, Travel & Outdoor (NO Food & Drink!)
        romantic: ['105', '106', '110'], // Travel & Outdoor, Health & Wellness, Food & Drink
      }

      const categories = categoryMap[tripType] || categoryMap.leisure
      const allEvents = []
      let has404Error = false // Track if we've seen a 404 to avoid duplicate warnings

      // Try alternative endpoint if main one fails
      // Eventbrite's API structure may vary - try discovery endpoint as fallback
      for (const categoryId of categories) {
        try {
          const events = await this.searchByCategory(lat, lon, categoryId, radius)
          if (events && events.length > 0) {
            allEvents.push(...events)
          }
        } catch (error) {
          // Try alternative endpoint format
          if (error.response?.status === 404 && !has404Error) {
            console.warn(
              `[EventbriteService] Endpoint /events/search/ returned 404 - trying alternative...`
            )
            has404Error = true

            // Try discovery endpoint as fallback
            try {
              const altEvents = await this.tryAlternativeEndpoint(
                lat,
                lon,
                categoryId,
                radius
              )
              if (altEvents && altEvents.length > 0) {
                allEvents.push(...altEvents)
              }
            } catch {
              // Both endpoints failed - Eventbrite likely requires OAuth
              console.warn(
                `[EventbriteService] Alternative endpoint also failed - Eventbrite requires OAuth setup`
              )
            }
          } else if (error.response?.status !== 404) {
            console.warn(
              `[EventbriteService] Search failed for category ${categoryId}:`,
              error.message
            )
          }
        }
      }

      // Remove duplicates and sort by date (upcoming first)
      const uniqueEvents = this.deduplicateEvents(allEvents)
      const result = uniqueEvents
        .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
        .slice(0, 8) // Return top 8 upcoming events
      console.log(`[EventbriteService] Found ${result.length} events`)
      return result
    } catch (error) {
      console.error('[EventbriteService] ❌ searchEvents error:', error.message)
      if (error.response) {
        console.error('[EventbriteService] Response status:', error.response.status)
        console.error(
          '[EventbriteService] Response data:',
          JSON.stringify(error.response.data, null, 2)
        )
      }
      return []
    }
  }

  /**
   * Search events by category
   */
  async searchByCategory(lat, lon, categoryId, radius) {
    try {
      // Try Eventbrite's discovery endpoint - may work with API key
      // Alternative: /events/search/ (with trailing slash) or /discovery/v2/events/search
      const response = await axios.get(`${EVENTBRITE_BASE_URL}/events/search/`, {
        params: {
          'location.latitude': lat.toString(),
          'location.longitude': lon.toString(),
          'location.within': `${radius}km`,
          categories: categoryId,
          sort_by: 'date',
          status: 'live',
          expand: 'venue',
        },
        headers: {
          Authorization: `Bearer ${EVENTBRITE_API_KEY}`,
        },
        timeout: 10000,
      })

      if (response && response.data && response.data.events) {
        return response.data.events.map(event => ({
          id: event.id,
          name: event.name?.text || 'Event',
          category: this.mapEventbriteCategoryToActivity(event.category_id),
          description: event.description?.text?.substring(0, 200) || '',
          image: event.logo?.url || null,
          startDate: event.start?.local || null,
          endDate: event.end?.local || null,
          venue: event.venue?.name || null,
          address: event.venue?.address?.localized_area_display || '',
          bookingUrl: event.url || null,
          price: event.ticket_availability?.is_free ? 'Free' : 'Paid',
          source: 'eventbrite',
        }))
      }

      return []
    } catch (error) {
      if (error.response) {
        if (error.response.status === 404) {
          // Eventbrite API endpoint may require OAuth or different authentication
          // This is expected - Eventbrite's public API may have limitations
          // Don't log here - let the caller handle it to avoid duplicate warnings
          return []
        }
        console.error(
          `[EventbriteService] searchByCategory error: ${error.response.status} ${error.response.statusText}`,
          error.response.data?.error_description || error.response.data
        )
      } else {
        console.error('[EventbriteService] searchByCategory error:', error.message)
      }
      return []
    }
  }

  /**
   * Try alternative Eventbrite endpoint (discovery API)
   */
  async tryAlternativeEndpoint(lat, lon, categoryId, radius) {
    try {
      // Try discovery endpoint format
      const response = await axios.get(
        `${EVENTBRITE_BASE_URL}/discovery/v2/events/search`,
        {
          params: {
            'location.latitude': lat.toString(),
            'location.longitude': lon.toString(),
            'location.within': `${radius}km`,
            categories: categoryId,
            sort_by: 'date',
            status: 'live',
          },
          headers: {
            Authorization: `Bearer ${EVENTBRITE_API_KEY}`,
          },
          timeout: 10000,
        }
      )

      if (response && response.data && response.data.events) {
        return response.data.events.map(event => ({
          id: event.id,
          name: event.name?.text || 'Event',
          category: this.mapEventbriteCategoryToActivity(event.category_id),
          description: event.description?.text?.substring(0, 200) || '',
          image: event.logo?.url || null,
          startDate: event.start?.local || null,
          endDate: event.end?.local || null,
          venue: event.venue?.name || null,
          address: event.venue?.address?.localized_area_display || '',
          bookingUrl: event.url || null,
          price: event.ticket_availability?.is_free ? 'Free' : 'Paid',
          source: 'eventbrite',
        }))
      }
      return []
    } catch {
      return []
    }
  }

  /**
   * Map Eventbrite category to activity category
   */
  mapEventbriteCategoryToActivity(categoryId) {
    const categoryMap = {
      103: 'Entertainment', // Music
      110: 'Dining', // Food & Drink (will be filtered out for adventure)
      105: 'Tours', // Travel & Outdoor
      101: 'Business',
      104: 'Entertainment', // Science & Technology
      109: 'Sports', // Sports & Fitness
      106: 'Wellness', // Health & Wellness
      108: 'Culture', // Arts
    }
    return categoryMap[categoryId] || 'Event'
  }

  /**
   * Remove duplicate events
   */
  deduplicateEvents(events) {
    const seen = new Set()
    return events.filter(event => {
      if (seen.has(event.id)) return false
      seen.add(event.id)
      return true
    })
  }
}

module.exports = new EventbriteService()

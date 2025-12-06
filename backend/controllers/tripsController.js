const supabase = require('../db/supabaseClient')
const { generateItinerary } = require('../services/aiItineraryService')
const { autoLayoutItinerary } = require('../services/adaptive_engine/smartItineraryLayout')

/**
 * Get user's trips
 */
async function getUserTrips(req, res) {
  try {
    const { userId } = req.params

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' })
    }

    const { data: trips, error } = await supabase
      .from('trips')
      .select('*, activities(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    res.json(trips || [])
  } catch (error) {
    console.error('Error getting user trips:', error)
    res.status(500).json({ error: 'Failed to fetch trips' })
  }
}

/**
 * Create a new trip
 */
async function createTrip(req, res) {
  try {
    const {
      userId,
      title,
      destination,
      start_date,
      end_date,
      description,
      cover_image_url,
    } = req.body

    console.log('Creating trip with data:', {
      userId,
      title,
      destination,
      start_date,
      end_date,
      hasDescription: !!description,
      hasCoverImage: !!cover_image_url,
    })

    if (!userId || !title || !destination) {
      return res.status(400).json({
        error: 'Missing required fields',
        received: { userId: !!userId, title: !!title, destination: !!destination },
      })
    }

    const { data: trip, error } = await supabase
      .from('trips')
      .insert({
        user_id: userId,
        title,
        destination,
        start_date,
        end_date,
        description,
        cover_image_url,
        status: 'planned',
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      throw error
    }

    console.log('Trip created successfully:', trip?.id)
    res.status(201).json(trip)
  } catch (error) {
    console.error('Error creating trip:', error)
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    })
    res.status(500).json({
      error: 'Failed to create trip',
      message: error.message,
      details: error.details || error.hint || 'Check server logs for more information',
    })
  }
}

/**
 * Update a trip
 */
async function updateTrip(req, res) {
  try {
    const { tripId } = req.params
    const updates = req.body

    const { data: trip, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('id', tripId)
      .select()
      .single()

    if (error) {
      throw error
    }

    res.json(trip)
  } catch (error) {
    console.error('Error updating trip:', error)
    res.status(500).json({ error: 'Failed to update trip' })
  }
}

/**
 * Delete a trip
 */
async function deleteTrip(req, res) {
  try {
    const { tripId } = req.params

    const { error } = await supabase.from('trips').delete().eq('id', tripId)

    if (error) {
      throw error
    }

    res.json({ message: 'Trip deleted successfully' })
  } catch (error) {
    console.error('Error deleting trip:', error)
    res.status(500).json({ error: 'Failed to delete trip' })
  }
}

/**
 * Generate AI-powered itinerary
 * POST /api/trips/generate-itinerary
 */
async function generateItineraryRoute(req, res) {
  try {
    const {
      destination,
      startDate,
      endDate,
      groupSize = 1,
      interests = [],
      budget = 'medium',
      pace = 'moderate',
      preferences = {},
      userId,
    } = req.body

    // Validate required fields
    if (!destination || !startDate || !endDate) {
      return res.status(400).json({
        error: 'Missing required fields: destination, startDate, endDate',
      })
    }

    // Generate itinerary using AI service
    let itinerary = await generateItinerary({
      destination,
      startDate,
      endDate,
      groupSize,
      interests,
      budget,
      pace,
      preferences,
    })

    // Apply smart auto-layout to generated itinerary before saving
    const tripForLayout = {
      itinerary_data: itinerary,
      trip_type: preferences.tripType || 'leisure',
      destination,
    }
    const optimizedLayout = await autoLayoutItinerary(tripForLayout, [])
    
    // Use optimized layout if available
    if (optimizedLayout && optimizedLayout.itinerary) {
      itinerary = optimizedLayout
    }

    // Save to database if userId provided
    if (userId) {
      const { data: trip, error: tripError } = await supabase
        .from('trips')
        .insert({
          user_id: userId,
          title: `${destination} Trip`,
          destination,
          start_date: startDate,
          end_date: endDate,
          description: `AI-generated itinerary for ${destination}`,
          status: 'planned',
          itinerary_data: itinerary, // Store optimized itinerary
        })
        .select()
        .single()

      if (tripError) {
        console.error('Error saving trip:', tripError)
        // Continue even if save fails
      } else {
        // Save activities
        const activities = []
        itinerary.itinerary.forEach(day => {
          day.activities.forEach(activity => {
            activities.push({
              trip_id: trip.id,
              title: activity.name,
              description: activity.description,
              activity_date: day.date,
              start_time: activity.startTime,
              end_time: activity.endTime,
              category: activity.category,
              location_lat: activity.location?.lat,
              location_lon: activity.location?.lon,
              location_address: activity.location?.address || '',
              metadata: {
                distance: activity.distance,
                travelTime: activity.travelTime,
                weather: activity.weather,
                notes: activity.notes,
              },
            })
          })
        })

        if (activities.length > 0) {
          const { error: activitiesError } = await supabase
            .from('activities')
            .insert(activities)

          if (activitiesError) {
            console.error('Error saving activities:', activitiesError)
          }
        }

        itinerary.tripId = trip.id
      }
    }

    res.json(itinerary)
  } catch (error) {
    console.error('Error generating itinerary:', error)
    res.status(500).json({
      error: 'Failed to generate itinerary',
      message: error.message,
    })
  }
}

/**
 * Get trip by ID with full details
 * GET /api/trips/:tripId
 */
async function getTripById(req, res) {
  try {
    const { tripId } = req.params

    // Get trip
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    // Get activities
    const { data: activities, error: activitiesError } = await supabase
      .from('activities')
      .select('*')
      .eq('trip_id', tripId)
      .order('activity_date', { ascending: true })
      .order('start_time', { ascending: true })

    if (activitiesError) {
      console.error('Error fetching activities:', activitiesError)
    }

    // Reconstruct itinerary from stored data or activities
    let itinerary = trip.itinerary_data
    if (!itinerary && activities) {
      // Build itinerary from activities
      itinerary = buildItineraryFromActivities(activities, trip)
    }

    res.json({
      ...trip,
      activities: activities || [],
      itinerary,
    })
  } catch (error) {
    console.error('Error getting trip:', error)
    res.status(500).json({ error: 'Failed to fetch trip' })
  }
}

/**
 * Build itinerary structure from activities
 */
function buildItineraryFromActivities(activities, trip) {
  const daysMap = {}

  activities.forEach(activity => {
    const date = activity.activity_date || trip.start_date
    if (!daysMap[date]) {
      daysMap[date] = {
        date,
        activities: [],
      }
    }

    daysMap[date].activities.push({
      id: activity.id,
      name: activity.title,
      description: activity.description,
      category: activity.category,
      startTime: activity.start_time,
      endTime: activity.end_time,
      location: {
        lat: activity.location_lat,
        lon: activity.location_lon,
        address: activity.location_address,
      },
      metadata: activity.metadata || {},
    })
  })

  return Object.values(daysMap).sort((a, b) => new Date(a.date) - new Date(b.date))
}

module.exports = {
  getUserTrips,
  createTrip,
  updateTrip,
  deleteTrip,
  generateItinerary: generateItineraryRoute,
  getTripById,
}

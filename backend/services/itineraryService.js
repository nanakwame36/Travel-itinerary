/**
 * Itinerary Service
 * Handles AI-powered itinerary generation
 * TODO: Integrate OpenAI API for intelligent itinerary generation
 */

/**
 * Generate itinerary for a destination
 * @param {string} city - City name
 * @param {number} days - Number of days
 * @param {Array} preferences - User preferences (optional)
 * @returns {Promise<Object>} Generated itinerary
 */
async function generateItinerary(city, days = 3, _preferences = []) {
  // TODO: Integrate OpenAI API
  // This is a stub that returns a sample itinerary structure

  const sampleItinerary = {
    destination: city,
    duration: days,
    activities: generateSampleActivities(city, days),
    generated_at: new Date().toISOString(),
  }

  return sampleItinerary
}

/**
 * Generate sample activities for development
 * @param {string} city - City name
 * @param {number} days - Number of days
 * @returns {Array} Array of activities
 */
function generateSampleActivities(city, days) {
  const activities = []
  const sampleActivities = [
    { title: 'City Tour', category: 'attraction', time: '09:00' },
    { title: 'Local Restaurant', category: 'restaurant', time: '12:00' },
    { title: 'Museum Visit', category: 'attraction', time: '14:00' },
    { title: 'Evening Walk', category: 'attraction', time: '18:00' },
  ]

  for (let day = 1; day <= days; day++) {
    sampleActivities.forEach((activity, _index) => {
      activities.push({
        day,
        title: `${activity.title} - Day ${day}`,
        description: `Explore ${city} on day ${day}`,
        category: activity.category,
        start_time: activity.time,
        location: city,
      })
    })
  }

  return activities
}

/**
 * Get prebuilt itineraries
 * @returns {Array} Array of prebuilt itineraries
 */
function getPrebuiltItineraries() {
  return [
    {
      id: 'paris-3d',
      destination: 'Paris',
      title: 'Paris in 3 Days',
      description: 'Experience the best of Paris in 3 days',
      duration_days: 3,
      cover_image_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34',
      activities: [
        { day: 1, title: 'Eiffel Tower Visit', time: '10:00', category: 'attraction' },
        { day: 1, title: 'Louvre Museum', time: '14:00', category: 'attraction' },
        { day: 2, title: 'Notre-Dame Cathedral', time: '09:00', category: 'attraction' },
        { day: 2, title: 'Seine River Cruise', time: '16:00', category: 'attraction' },
        {
          day: 3,
          title: 'Montmartre & Sacré-Cœur',
          time: '10:00',
          category: 'attraction',
        },
      ],
    },
    {
      id: 'ghana-5d',
      destination: 'Ghana',
      title: 'Ghana Adventure - 5 Days',
      description: 'Discover the rich culture and history of Ghana',
      duration_days: 5,
      cover_image_url: 'https://images.unsplash.com/photo-1582571359710-1c2c48e4f185',
      activities: [
        { day: 1, title: 'Accra City Tour', time: '09:00', category: 'attraction' },
        { day: 2, title: 'Cape Coast Castle', time: '10:00', category: 'attraction' },
        { day: 3, title: 'Kakum National Park', time: '08:00', category: 'attraction' },
        { day: 4, title: 'Elmina Castle', time: '10:00', category: 'attraction' },
        {
          day: 5,
          title: 'Local Market Experience',
          time: '09:00',
          category: 'attraction',
        },
      ],
    },
    {
      id: 'nyc-4d',
      destination: 'New York City',
      title: 'NYC Highlights - 4 Days',
      description: 'The ultimate New York City experience',
      duration_days: 4,
      cover_image_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9',
      activities: [
        { day: 1, title: 'Statue of Liberty', time: '09:00', category: 'attraction' },
        { day: 1, title: 'Times Square', time: '14:00', category: 'attraction' },
        { day: 2, title: 'Central Park', time: '10:00', category: 'attraction' },
        { day: 3, title: 'Brooklyn Bridge', time: '09:00', category: 'attraction' },
        { day: 4, title: 'Museum of Modern Art', time: '11:00', category: 'attraction' },
      ],
    },
    {
      id: 'tokyo-4d',
      destination: 'Tokyo',
      title: 'Tokyo Discovery - 4 Days',
      description: 'Explore the vibrant city of Tokyo',
      duration_days: 4,
      cover_image_url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf',
      activities: [
        { day: 1, title: 'Shibuya Crossing', time: '10:00', category: 'attraction' },
        { day: 1, title: 'Senso-ji Temple', time: '14:00', category: 'attraction' },
        { day: 2, title: 'Tokyo Skytree', time: '09:00', category: 'attraction' },
        { day: 3, title: 'Tsukiji Fish Market', time: '07:00', category: 'attraction' },
        { day: 4, title: 'Meiji Shrine', time: '10:00', category: 'attraction' },
      ],
    },
  ]
}

module.exports = {
  generateItinerary,
  getPrebuiltItineraries,
}

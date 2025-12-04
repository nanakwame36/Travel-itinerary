import { API_BASE_URL } from './apiConfig'

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API call failed:', error)
    throw error
  }
}

// Trip API functions
export const tripAPI = {
  getAll: async () => {
    return await apiCall('/trips')
  },

  getById: async id => {
    return await apiCall(`/trips/${id}`)
  },

  create: async tripData => {
    return await apiCall('/trips', {
      method: 'POST',
      body: JSON.stringify(tripData),
    })
  },

  update: async (id, tripData) => {
    return await apiCall(`/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tripData),
    })
  },

  delete: async id => {
    return await apiCall(`/trips/${id}`, {
      method: 'DELETE',
    })
  },
}

// Activity API functions
export const activityAPI = {
  getByTrip: async tripId => {
    return await apiCall(`/activities/trip/${tripId}`)
  },

  create: async (tripId, activityData) => {
    return await apiCall(`/activities/trip/${tripId}`, {
      method: 'POST',
      body: JSON.stringify(activityData),
    })
  },

  update: async (tripId, activityId, activityData) => {
    return await apiCall(`/activities/trip/${tripId}/activity/${activityId}`, {
      method: 'PUT',
      body: JSON.stringify(activityData),
    })
  },

  delete: async (tripId, activityId) => {
    return await apiCall(`/activities/trip/${tripId}/activity/${activityId}`, {
      method: 'DELETE',
    })
  },
}

// Health check
export const checkHealth = async () => {
  return await apiCall('/health')
}

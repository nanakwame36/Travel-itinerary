/**
 * Adaptive Engine API
 * Handles adaptive signals and optimization
 */

import { API_BASE_URL } from '../utils/apiConfig'

/**
 * Get signals for a trip
 * @param {string} tripId - Trip ID
 * @param {string} status - Filter by status (optional)
 * @returns {Promise<Array>} Array of signals
 */
export const getSignals = async (tripId, status = null) => {
  try {
    let url = `${API_BASE_URL}/adaptive/${tripId}/signals`
    if (status) {
      url += `?status=${status}`
    }

    console.log('[adaptive.js] Fetching signals from:', url)
    const response = await fetch(url)
    const data = await response.json()

    console.log('[adaptive.js] Signals response:', {
      ok: response.ok,
      status: response.status,
      signalsCount: data.signals?.length || 0,
      signals: data.signals,
    })

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch signals')
    }

    // Parse JSONB columns from Supabase (they may come as strings)
    return (data.signals || []).map(signal => ({
      ...signal,
      suggested_changes: typeof signal.suggested_changes === 'string'
        ? JSON.parse(signal.suggested_changes)
        : signal.suggested_changes,
      activity: typeof signal.activity === 'string'
        ? JSON.parse(signal.activity)
        : signal.activity,
    }))
  } catch (error) {
    console.error('[adaptive.js] Error fetching signals:', error)
    throw error
  }
}

/**
 * Apply changes from a signal
 * @param {string} tripId - Trip ID
 * @param {string} signalId - Signal ID
 * @returns {Promise<Object>} Result object
 */
export const applyChanges = async (tripId, signalId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/applyChanges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ signalId }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to apply changes')
    }

    return data
  } catch (error) {
    console.error('Error applying changes:', error)
    throw error
  }
}

/**
 * Dismiss a signal
 * @param {string} tripId - Trip ID
 * @param {string} signalId - Signal ID
 * @returns {Promise<Object>} Result object
 */
export const dismissSignal = async (tripId, signalId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/dismissSignal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ signalId }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to dismiss signal')
    }

    return data
  } catch (error) {
    console.error('Error dismissing signal:', error)
    throw error
  }
}

/**
 * Optimize trip based on all active signals
 * @param {string} tripId - Trip ID
 * @returns {Promise<Object>} Optimized itinerary
 */
export const optimizeDay = async tripId => {
  try {
    console.log('[adaptive.js] Calling optimize API for trip:', tripId)
    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/optimize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    console.log('[adaptive.js] Response status:', response.status)
    const data = await response.json()
    console.log('[adaptive.js] Response data:', data)

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Failed to optimize trip')
    }

    return data
  } catch (error) {
    console.error('[adaptive.js] Error optimizing trip:', error)
    throw error
  }
}

/**
 * Check trip and generate signals (for testing)
 * @param {string} tripId - Trip ID
 * @returns {Promise<Object>} Result with created signals
 */
export const checkTrip = async tripId => {
  try {
    console.log('[adaptive.js] Calling check API for trip:', tripId)
    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Failed to check trip')
    }

    return data
  } catch (error) {
    console.error('[adaptive.js] Error checking trip:', error)
    throw error
  }
}

/**
 * Create test signals for a trip (for testing)
 * @param {string} tripId - Trip ID
 * @returns {Promise<Object>} Result with created signals
 */
export const createTestSignals = async tripId => {
  try {
    console.log('[adaptive.js] Creating test signals for trip:', tripId)
    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/test-signals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Failed to create test signals')
    }

    return data
  } catch (error) {
    console.error('[adaptive.js] Error creating test signals:', error)
    throw error
  }
}

/**
 * Apply alternative activity change
 * @param {string} tripId - Trip ID
 * @param {string} signalId - Signal ID
 * @param {Object} alternative - Alternative activity object
 * @returns {Promise<Object>} Result object
 */
export const applyAlternativeChange = async (tripId, signalId, alternative) => {
  try {
    console.log('[applyAlternativeChange] Sending request:', {
      tripId,
      signalId,
      alternative: {
        name: alternative?.name || alternative?.title,
        source: alternative?.source,
        rating: alternative?.rating,
      },
    })

    const response = await fetch(`${API_BASE_URL}/adaptive/${tripId}/applyAlternative`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        signalId, 
        alternative, // 👈 FIX — send the actual activity object
        activity: alternative, // Also send as 'activity' for backward compatibility
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to apply alternative change')
    }

    return data
  } catch (error) {
    console.error('Error applying alternative change:', error)
    throw error
  }
}

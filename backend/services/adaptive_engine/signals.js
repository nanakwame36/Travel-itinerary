/**
 * Adaptive Signals Service
 * Manages adaptive signals for trips
 */

const supabase = require('../../db/supabaseClient')

/**
 * Create a new signal
 * @param {string} tripId - Trip ID
 * @param {string} type - Signal type
 * @param {string} message - Signal message
 * @param {Object} suggestedChanges - Suggested changes object
 * @param {Object} activity - Activity object (optional)
 * @returns {Promise<Object>} Created signal
 */
async function createSignal(tripId, type, message, suggestedChanges = {}, activity = null) {
  try {
    const { data, error } = await supabase
      .from('adaptive_signals')
      .insert({
        trip_id: tripId,
        type,
        message,
        suggested_changes: suggestedChanges,
        activity: activity,
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating signal:', error)
      throw error
    }

    // Parse JSONB columns from Supabase (they may come as strings)
    return {
      ...data,
      suggested_changes: typeof data.suggested_changes === 'string'
        ? JSON.parse(data.suggested_changes)
        : data.suggested_changes,
      activity: typeof data.activity === 'string'
        ? JSON.parse(data.activity)
        : data.activity,
    }
  } catch (error) {
    console.error('Error in createSignal:', error)
    throw error
  }
}

/**
 * Get all signals for a trip
 * @param {string} tripId - Trip ID
 * @param {string} status - Filter by status (optional)
 * @returns {Promise<Array>} Array of signals
 */
async function getSignals(tripId, status = null) {
  try {
    let query = supabase
      .from('adaptive_signals')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching signals:', error)
      throw error
    }

    // Parse JSONB columns from Supabase (they may come as strings)
    return (data || []).map(signal => ({
      ...signal,
      suggested_changes: typeof signal.suggested_changes === 'string'
        ? JSON.parse(signal.suggested_changes)
        : signal.suggested_changes,
      activity: typeof signal.activity === 'string'
        ? JSON.parse(signal.activity)
        : signal.activity,
    }))
  } catch (error) {
    console.error('Error in getSignals:', error)
    throw error
  }
}

/**
 * Mark a signal as applied
 * @param {string} signalId - Signal ID
 * @returns {Promise<Object>} Updated signal
 */
async function markSignalApplied(signalId) {
  try {
    const { data, error } = await supabase
      .from('adaptive_signals')
      .update({ status: 'applied' })
      .eq('id', signalId)
      .select()
      .single()

    if (error) {
      console.error('Error marking signal as applied:', error)
      throw error
    }

    // Parse JSONB columns from Supabase (they may come as strings)
    return {
      ...data,
      suggested_changes: typeof data.suggested_changes === 'string'
        ? JSON.parse(data.suggested_changes)
        : data.suggested_changes,
      activity: typeof data.activity === 'string'
        ? JSON.parse(data.activity)
        : data.activity,
    }
  } catch (error) {
    console.error('Error in markSignalApplied:', error)
    throw error
  }
}

/**
 * Mark a signal as dismissed
 * @param {string} signalId - Signal ID
 * @returns {Promise<Object>} Updated signal
 */
async function markSignalDismissed(signalId) {
  try {
    const { data, error } = await supabase
      .from('adaptive_signals')
      .update({ status: 'dismissed' })
      .eq('id', signalId)
      .select()
      .single()

    if (error) {
      console.error('Error marking signal as dismissed:', error)
      throw error
    }

    // Parse JSONB columns from Supabase (they may come as strings)
    return {
      ...data,
      suggested_changes: typeof data.suggested_changes === 'string'
        ? JSON.parse(data.suggested_changes)
        : data.suggested_changes,
      activity: typeof data.activity === 'string'
        ? JSON.parse(data.activity)
        : data.activity,
    }
  } catch (error) {
    console.error('Error in markSignalDismissed:', error)
    throw error
  }
}

/**
 * Get active signals (pending status)
 * @param {string} tripId - Trip ID
 * @returns {Promise<Array>} Array of active signals
 */
async function getActiveSignals(tripId) {
  return getSignals(tripId, 'pending')
}

module.exports = {
  createSignal,
  getSignals,
  markSignalApplied,
  markSignalDismissed,
  getActiveSignals,
}

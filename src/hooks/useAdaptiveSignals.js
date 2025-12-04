/**
 * useAdaptiveSignals Hook
 * Polls for adaptive signals every 30 seconds
 */

import { useState, useEffect, useRef } from 'react'

import { getSignals } from '../api/adaptive'

/**
 * Hook to manage adaptive signals for a trip
 * @param {string} tripId - Trip ID
 * @param {Object} options - Options
 * @param {boolean} options.enabled - Whether polling is enabled (default: true)
 * @param {number} options.pollInterval - Polling interval in ms (default: 30000)
 * @returns {Object} { signals, loading, error, refresh }
 */
export const useAdaptiveSignals = (tripId, options = {}) => {
  const { enabled = true, pollInterval = 30000 } = options
  const [signals, setSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  const fetchSignals = async () => {
    if (!tripId) {
      console.log('[useAdaptiveSignals] No tripId, clearing signals')
      setSignals([])
      setLoading(false)
      return
    }

    try {
      setError(null)
      console.log('[useAdaptiveSignals] Fetching signals for tripId:', tripId, 'status: pending')
      // First try pending signals
      let data = await getSignals(tripId, 'pending')
      console.log('[useAdaptiveSignals] Received pending signals:', data?.length || 0, data)
      
      // If no pending signals, try fetching all signals to see what we have
      if (!data || data.length === 0) {
        console.log('[useAdaptiveSignals] No pending signals, fetching all signals')
        const allSignals = await getSignals(tripId, null)
        console.log('[useAdaptiveSignals] All signals:', allSignals?.length || 0, allSignals)
        // Use all signals if pending is empty (for testing purposes)
        data = allSignals || []
      }
      
      // Parse JSONB columns from Supabase (they may come as strings) - safety check
      const parsedData = (data || []).map(signal => ({
        ...signal,
        suggested_changes: typeof signal.suggested_changes === 'string'
          ? JSON.parse(signal.suggested_changes)
          : signal.suggested_changes,
        activity: typeof signal.activity === 'string'
          ? JSON.parse(signal.activity)
          : signal.activity,
      }))
      
      setSignals(parsedData)
    } catch (err) {
      console.error('[useAdaptiveSignals] Error fetching signals:', err)
      setError(err.message)
      setSignals([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchSignals()
  }, [tripId])

  // Set up polling
  useEffect(() => {
    if (!enabled || !tripId) {
      return
    }

    intervalRef.current = setInterval(() => {
      fetchSignals()
    }, pollInterval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [enabled, tripId, pollInterval])

  // Manual refresh function
  const refresh = () => {
    setLoading(true)
    fetchSignals()
  }

  // Calculate active count (pending signals only)
  const activeSignals = signals.filter(s => s.status === 'pending')
  const activeCount = activeSignals.length
  
  // Log for debugging
  useEffect(() => {
    if (signals.length > 0) {
      console.log('[useAdaptiveSignals] Signal status breakdown:', {
        total: signals.length,
        pending: signals.filter(s => s.status === 'pending').length,
        applied: signals.filter(s => s.status === 'applied').length,
        dismissed: signals.filter(s => s.status === 'dismissed').length,
        activeCount,
      })
    }
  }, [signals, activeCount])

  return {
    signals,
    loading,
    error,
    refresh,
    activeCount,
  }
}

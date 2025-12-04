import { useState, useEffect } from 'react'

import { getUserTrips, createTrip, updateTrip, deleteTrip } from '../api/trips'

/**
 * Hook for managing user trips
 */
export const useTrips = userId => {
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (userId) {
      loadTrips()
    }
  }, [userId])

  const loadTrips = async () => {
    if (!userId) return

    try {
      setLoading(true)
      setError(null)
      const data = await getUserTrips(userId)
      setTrips(data)
    } catch (err) {
      setError(err.message)
      console.error('Error loading trips:', err)
    } finally {
      setLoading(false)
    }
  }

  const addTrip = async tripData => {
    try {
      const newTrip = await createTrip({ ...tripData, userId })
      setTrips(prev => [newTrip, ...prev])
      return newTrip
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const modifyTrip = async (tripId, tripData) => {
    try {
      const updatedTrip = await updateTrip(tripId, tripData)
      setTrips(prev => prev.map(trip => (trip.id === tripId ? updatedTrip : trip)))
      return updatedTrip
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const removeTrip = async tripId => {
    try {
      await deleteTrip(tripId)
      setTrips(prev => prev.filter(trip => trip.id !== tripId))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return {
    trips,
    loading,
    error,
    addTrip,
    updateTrip: modifyTrip,
    removeTrip,
    refetch: loadTrips,
  }
}

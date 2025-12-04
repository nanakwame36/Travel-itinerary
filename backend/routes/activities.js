const express = require('express')

const router = express.Router()
const Trip = require('../models/Trip')

// GET all activities for a trip
router.get('/trip/:tripId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }
    res.json(trip.activities)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST add an activity to a trip
router.post('/trip/:tripId', async (req, res) => {
  try {
    const { title, description, date, time, location } = req.body

    if (!title || !date) {
      return res.status(400).json({ error: 'Title and date are required' })
    }

    const trip = await Trip.findById(req.params.tripId)
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    const newActivity = {
      title,
      description: description || '',
      date,
      time: time || null,
      location: location || null,
    }

    trip.activities.push(newActivity)
    const updatedTrip = await trip.save()

    const addedActivity = updatedTrip.activities[updatedTrip.activities.length - 1]
    res.status(201).json(addedActivity)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// PUT update an activity
router.put('/trip/:tripId/activity/:activityId', async (req, res) => {
  try {
    const { title, description, date, time, location } = req.body

    const trip = await Trip.findById(req.params.tripId)
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    const activity = trip.activities.id(req.params.activityId)
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' })
    }

    activity.title = title || activity.title
    activity.description = description !== undefined ? description : activity.description
    activity.date = date || activity.date
    activity.time = time !== undefined ? time : activity.time
    activity.location = location !== undefined ? location : activity.location

    const updatedTrip = await trip.save()
    const updatedActivity = updatedTrip.activities.id(req.params.activityId)
    res.json(updatedActivity)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// DELETE an activity
router.delete('/trip/:tripId/activity/:activityId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' })
    }

    const activity = trip.activities.id(req.params.activityId)
    if (!activity) {
      return res.status(404).json({ error: 'Activity not found' })
    }

    activity.deleteOne()
    await trip.save()

    res.json({ message: 'Activity deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router

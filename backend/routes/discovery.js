const express = require('express')
const router = express.Router()
const { getCinematicFeed } = require('../services/discovery/cinematicFeedService')

/**
 * @route   GET /api/discovery/cinematic
 * @desc    Get cinematic travel feed (TikTok-style vertical feed)
 * @access  Public
 * @query   persona (optional) - explorer, foodie, luxury, culture, nightlife
 */
router.get('/cinematic', async (req, res) => {
  try {
    const persona = req.query.persona || 'explorer'
    const result = await getCinematicFeed({ persona })
    res.json(result)
  } catch (e) {
    console.error('[Discovery] Cinematic feed error:', e)
    res.status(500).json({ error: 'Failed to load cinematic feed' })
  }
})

module.exports = router


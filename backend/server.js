const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
require('dotenv').config()

// Log API key status on startup
console.log('\n🔑 API Key Status:')
console.log(
  '  Yelp API Key:',
  process.env.YELP_API_KEY
    ? `✅ Loaded (${process.env.YELP_API_KEY.length} chars)`
    : '❌ NOT FOUND'
)
console.log(
  '  Eventbrite API Key:',
  process.env.EVENTBRITE_API_KEY
    ? `✅ Loaded (${process.env.EVENTBRITE_API_KEY.length} chars)`
    : '❌ NOT FOUND'
)
console.log(
  '  Google Places API Key:',
  process.env.GOOGLE_PLACES_API_KEY
    ? `✅ Loaded (${process.env.GOOGLE_PLACES_API_KEY.length} chars)`
    : '❌ NOT FOUND'
)
console.log(
  '  Unsplash Access Key:',
  process.env.UNSPLASH_ACCESS_KEY
    ? `✅ Loaded (${process.env.UNSPLASH_ACCESS_KEY.length} chars)`
    : '⚠️  Not set (using free fallback)'
)
console.log('')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// Routes
const tripRoutes = require('./routes/trips')
const activityRoutes = require('./routes/activities')
const destinationRoutes = require('./routes/destinations')
const prebuiltRoutes = require('./routes/prebuilt')
const weatherRoutes = require('./routes/weather')
const currencyRoutes = require('./routes/currency')
const aggregationRoutes = require('./routes/aggregation')
const adaptiveRoutes = require('./routes/adaptive')
const imageRoutes = require('./routes/images')
const discoveryRoutes = require('./routes/discovery')

app.use('/api/trips', tripRoutes)
app.use('/api/activities', activityRoutes)
app.use('/api/destinations', destinationRoutes)
app.use('/api/prebuilt', prebuiltRoutes)
app.use('/api/weather', weatherRoutes)
app.use('/api/currency', currencyRoutes)
app.use('/api/search', aggregationRoutes)
app.use('/api/adaptive', adaptiveRoutes)
app.use('/api/images', imageRoutes)
app.use('/api/discovery', discoveryRoutes)

// Root route
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Travel Itinerary API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      destinations: '/api/destinations',
      trips: '/api/trips',
      activities: '/api/activities',
    },
  })
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Travel Itinerary API is running' })
})

// Test endpoint to check API key status
app.get('/api/test/keys', (req, res) => {
  res.json({
    yelp: !!process.env.YELP_API_KEY,
    eventbrite: !!process.env.EVENTBRITE_API_KEY,
    googlePlaces: !!process.env.GOOGLE_PLACES_API_KEY,
    yelpLength: process.env.YELP_API_KEY?.length || 0,
    eventbriteLength: process.env.EVENTBRITE_API_KEY?.length || 0,
  })
})

// Cron Jobs
const cron = require('node-cron')
const weatherCron = require('./cron/weatherCron')
const closureCron = require('./cron/closureCron')
const flightCron = require('./cron/flightCron')
const mealTimingCron = require('./cron/mealTimingCron')

// Schedule cron jobs
// Weather check every 3 hours
cron.schedule('0 */3 * * *', () => {
  console.log('🌤️  Running weather monitor cron job...')
  weatherCron.run()
})

// Closure check every 12 hours
cron.schedule('0 */12 * * *', () => {
  console.log('🚪 Running closure monitor cron job...')
  closureCron.run()
})

// Flight check every 15 minutes
cron.schedule('*/15 * * * *', () => {
  console.log('✈️  Running flight monitor cron job...')
  flightCron.run()
})

// Meal timing check every 2 hours
cron.schedule('0 */2 * * *', () => {
  console.log('🍽️  Running meal timing monitor cron job...')
  mealTimingCron.run()
})

console.log('⏰ Cron jobs scheduled')

// Start server (using Supabase, not MongoDB)
// MongoDB connection removed - we're using Supabase
app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `🚀 Server running on http://0.0.0.0:${PORT} (accessible from all network interfaces)`
  )
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  console.log(`✅ Using Supabase for database`)
})

module.exports = app

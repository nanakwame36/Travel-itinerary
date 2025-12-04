require('dotenv').config()

const eventbriteService = require('./services/eventbriteService')
const yelpService = require('./services/yelpService')

async function testAPIs() {
  console.log('🧪 Testing API Keys...\n')

  // Test coordinates for London, UK (good API coverage)
  const lat = 51.5074
  const lon = -0.1278
  const tripType = 'leisure'

  console.log('📍 Testing with: London, UK (lat: 51.5074, lon: -0.1278)')
  console.log('🎯 Trip Type: Leisure\n')

  // Check if keys are loaded
  console.log('📋 API Key Status:')
  console.log(
    `   Yelp API Key: ${process.env.YELP_API_KEY ? '✅ Found (' + process.env.YELP_API_KEY.substring(0, 20) + '...)' : '❌ NOT FOUND'}`
  )
  console.log(
    `   Eventbrite API Key: ${process.env.EVENTBRITE_API_KEY ? '✅ Found (' + process.env.EVENTBRITE_API_KEY.substring(0, 10) + '...)' : '❌ NOT FOUND'}`
  )
  console.log('')

  // Test Yelp
  console.log('🍽️  Testing Yelp API...')
  try {
    const yelpResults = await yelpService.searchBusinesses(lat, lon, tripType, 5000)
    console.log(`   ✅ Yelp API Working! Found ${yelpResults.length} businesses`)
    if (yelpResults.length > 0) {
      console.log(`   📊 Sample: ${yelpResults[0].name} (${yelpResults[0].rating}⭐)`)
    }
  } catch (error) {
    console.log(`   ❌ Yelp API Error: ${error.message}`)
  }
  console.log('')

  // Test Eventbrite
  console.log('📅 Testing Eventbrite API...')
  try {
    const eventbriteResults = await eventbriteService.searchEvents(lat, lon, tripType, 50)
    console.log(`   ✅ Eventbrite API Working! Found ${eventbriteResults.length} events`)
    if (eventbriteResults.length > 0) {
      console.log(`   📊 Sample: ${eventbriteResults[0].name}`)
    }
  } catch (error) {
    console.log(`   ❌ Eventbrite API Error: ${error.message}`)
  }
  console.log('')

  console.log('✅ Test complete!')
  process.exit(0)
}

testAPIs().catch(error => {
  console.error('❌ Test failed:', error)
  process.exit(1)
})

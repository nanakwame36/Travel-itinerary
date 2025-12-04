require('dotenv').config()

const eventbriteService = require('./services/eventbriteService')
const yelpService = require('./services/yelpService')

async function testServices() {
  console.log('🧪 Testing Yelp and Eventbrite Services Directly...\n')

  // Test with New York coordinates
  const lat = 40.7128
  const lon = -74.006
  const tripType = 'leisure'

  console.log('📍 Testing location: New York (40.7128, -74.006)')
  console.log('🎯 Trip type: leisure\n')

  // Test Yelp
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🍽️  Testing Yelp Service...')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  try {
    const yelpResults = await yelpService.searchBusinesses(lat, lon, tripType, 5000)
    console.log(`\n✅ Yelp returned ${yelpResults.length} businesses`)
    if (yelpResults.length > 0) {
      console.log('\n📋 Sample businesses:')
      yelpResults.slice(0, 3).forEach((biz, i) => {
        console.log(
          `   ${i + 1}. ${biz.name} (${biz.rating}⭐, ${biz.reviewCount} reviews)`
        )
        console.log(`      Category: ${biz.category}`)
        console.log(`      Source: ${biz.source}`)
      })
    } else {
      console.log('\n⚠️  Yelp returned 0 businesses')
    }
  } catch (error) {
    console.error('\n❌ Yelp test failed:', error.message)
    if (error.response) {
      console.error('   Status:', error.response.status)
      console.error('   Data:', JSON.stringify(error.response.data, null, 2))
    }
  }

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🎫 Testing Eventbrite Service...')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  try {
    const eventbriteResults = await eventbriteService.searchEvents(lat, lon, tripType, 50)
    console.log(`\n✅ Eventbrite returned ${eventbriteResults.length} events`)
    if (eventbriteResults.length > 0) {
      console.log('\n📋 Sample events:')
      eventbriteResults.slice(0, 3).forEach((event, i) => {
        console.log(`   ${i + 1}. ${event.name}`)
        console.log(`      Category: ${event.category}`)
        console.log(`      Date: ${event.startDate || 'TBD'}`)
        console.log(`      Source: ${event.source}`)
      })
    } else {
      console.log('\n⚠️  Eventbrite returned 0 events')
    }
  } catch (error) {
    console.error('\n❌ Eventbrite test failed:', error.message)
    if (error.response) {
      console.error('   Status:', error.response.status)
      console.error('   Data:', JSON.stringify(error.response.data, null, 2))
    }
  }

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📊 Summary')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('If both services returned 0 results, check:')
  console.log('  1. API keys are correct in .env')
  console.log('  2. API keys have proper permissions')
  console.log('  3. Network connectivity')
  console.log('  4. API rate limits not exceeded')
}

testServices().catch(console.error)

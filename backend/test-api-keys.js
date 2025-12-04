require('dotenv').config()

console.log('🔑 Checking API Keys...\n')

const yelpKey = process.env.YELP_API_KEY
const eventbriteKey = process.env.EVENTBRITE_API_KEY
const googlePlacesKey = process.env.GOOGLE_PLACES_API_KEY

console.log(
  'Yelp API Key:',
  yelpKey
    ? `${yelpKey.substring(0, 10)}...${yelpKey.substring(yelpKey.length - 4)} (${yelpKey.length} chars)`
    : '❌ NOT FOUND'
)
console.log(
  'Eventbrite API Key:',
  eventbriteKey
    ? `${eventbriteKey.substring(0, 10)}...${eventbriteKey.substring(eventbriteKey.length - 4)} (${eventbriteKey.length} chars)`
    : '❌ NOT FOUND'
)
console.log(
  'Google Places API Key:',
  googlePlacesKey
    ? `${googlePlacesKey.substring(0, 10)}...${googlePlacesKey.substring(googlePlacesKey.length - 4)} (${googlePlacesKey.length} chars)`
    : '❌ NOT FOUND'
)

if (!yelpKey && !eventbriteKey && !googlePlacesKey) {
  console.log('\n⚠️  WARNING: No API keys found!')
  console.log('   Make sure your .env file is in the backend/ directory')
  console.log('   And contains: YELP_API_KEY=... and EVENTBRITE_API_KEY=...')
} else {
  console.log('\n✅ API keys are loaded!')
}

require('dotenv').config()
const axios = require('axios')

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api'

async function testBackendAPI() {
  console.log('🧪 Testing Backend API Endpoint...\n')

  // Test with New York coordinates
  const params = new URLSearchParams({
    destination: 'New York',
    lat: '40.7128',
    lon: '-74.006',
    tripType: 'leisure',
  })

  const url = `${API_BASE_URL}/destinations/suggestions/quick?${params.toString()}`
  console.log(`📡 Calling: ${url}\n`)

  try {
    const response = await axios.get(url)
    console.log('✅ Response Status:', response.status)
    console.log('\n📊 Response Data:')
    console.log(JSON.stringify(response.data, null, 2))

    if (response.data.topActivities) {
      console.log('\n🔍 Activity Analysis:')
      console.log(`   Total activities: ${response.data.topActivities.length}`)
      const sources = response.data.topActivities.map(a => a.source || 'unknown')
      const sourceCounts = {}
      sources.forEach(s => {
        sourceCounts[s] = (sourceCounts[s] || 0) + 1
      })
      console.log('   Sources:', sourceCounts)

      const withRatings = response.data.topActivities.filter(a => a.rating).length
      console.log(`   Activities with ratings: ${withRatings}`)

      if (withRatings === 0) {
        console.log('\n⚠️  WARNING: No activities have ratings!')
        console.log('   This means Yelp/Google Places are NOT being used.')
        console.log('   Only OpenTripMap fallback is working.')
      } else {
        console.log('\n✅ SUCCESS: Activities have ratings from Yelp/Google Places!')
      }
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
    if (error.response) {
      console.error('   Status:', error.response.status)
      console.error('   Data:', error.response.data)
    }
  }
}

testBackendAPI()

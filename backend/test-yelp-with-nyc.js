require('dotenv').config()
const axios = require('axios')

async function testYelpWithNYC() {
  console.log('🧪 Testing Yelp API with correct NYC coordinates...\n')

  try {
    const response = await axios.get(
      'http://localhost:3000/api/destinations/suggestions/quick?destination=New+York&lat=40.7128&lon=-74.006&tripType=leisure'
    )
    const data = response.data

    console.log('✅ API Response:')
    console.log(`  Activities: ${data.topActivities?.length || 0}`)

    if (data.topActivities && data.topActivities.length > 0) {
      const sources = {}
      data.topActivities.forEach(a => {
        sources[a.source] = (sources[a.source] || 0) + 1
      })
      console.log('  Sources:', sources)

      const withRatings = data.topActivities.filter(a => a.rating).length
      console.log(`  With ratings: ${withRatings}`)

      if (withRatings > 0) {
        console.log('\n✅ SUCCESS: Yelp is working!')
        console.log('\n📋 Sample activities:')
        data.topActivities.slice(0, 3).forEach((a, i) => {
          console.log(
            `   ${i + 1}. ${a.name} (${a.rating}⭐, source: ${a.source || 'unknown'})`
          )
        })
      } else {
        console.log('\n⚠️  No ratings - Yelp not being used')
        console.log(
          '   Activities:',
          data.topActivities.map(a => a.name)
        )
      }
    } else {
      console.log('\n❌ No activities returned')
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
    if (error.code === 'ECONNREFUSED') {
      console.error('   Server is not running on port 3000')
    } else if (error.response) {
      console.error('   Status:', error.response.status)
      console.error('   Data:', error.response.data)
    } else {
      console.error('   Full error:', error)
    }
  }
}

testYelpWithNYC()

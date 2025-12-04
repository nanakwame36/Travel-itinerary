require('dotenv').config()
const axios = require('axios')

async function testRanking() {
  try {
    const response = await axios.get(
      'http://localhost:3000/api/destinations/search?query=New+York&limit=5'
    )
    console.log('Ranked results for "New York":\n')
    response.data.forEach((d, i) => {
      console.log(`${i + 1}. ${d.name}, ${d.country}`)
      console.log(`   Coordinates: ${d.lat}, ${d.lon}`)
      console.log(
        `   ${d.lat === 40.7128 && d.lon === -74.006 ? '✅ NYC (correct)' : '❌ Wrong location'}\n`
      )
    })

    if (response.data[0].lat === 40.7128 && response.data[0].lon === -74.006) {
      console.log('✅ SUCCESS: NYC is ranked first!')
    } else {
      console.log('❌ FAILED: NYC is not ranked first')
      console.log(
        '   First result is:',
        response.data[0].name,
        'at',
        response.data[0].lat,
        response.data[0].lon
      )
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

testRanking()

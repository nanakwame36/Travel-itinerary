require('dotenv').config()
const axios = require('axios')

async function checkRunningServer() {
  console.log('🔍 Checking Running Server API Keys...\n')

  try {
    const response = await axios.get('http://localhost:3000/api/test/keys', {
      timeout: 3000,
    })

    console.log('✅ Server is running and responded:')
    console.log(JSON.stringify(response.data, null, 2))

    if (!response.data.yelp) {
      console.log('\n⚠️  WARNING: Yelp API key NOT loaded in running server!')
      console.log('   The server needs to be restarted to load API keys from .env')
    } else {
      console.log('\n✅ Yelp API key is loaded in the running server')
    }

    if (!response.data.eventbrite) {
      console.log('\n⚠️  WARNING: Eventbrite API key NOT loaded in running server!')
      console.log('   The server needs to be restarted to load API keys from .env')
    } else {
      console.log('\n✅ Eventbrite API key is loaded in the running server')
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server is not running on port 3000')
      console.log('   Start the server with: npm start')
    } else {
      console.error('❌ Error:', error.message)
    }
  }
}

checkRunningServer()

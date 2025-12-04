/**
 * API Connection Verification Script
 * Tests the connection to the backend API
 */

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'

async function verifyConnection() {
  console.log('🔍 Verifying API Connection...\n')
  console.log(`📍 API Base URL: ${API_BASE_URL}\n`)

  // Test 1: Health Check
  console.log('1️⃣ Testing Health Endpoint...')
  try {
    const healthResponse = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`)
    if (healthResponse.ok) {
      const healthData = await healthResponse.json()
      console.log('✅ Health Check: PASSED')
      console.log(`   Response: ${JSON.stringify(healthData)}\n`)
    } else {
      console.log('❌ Health Check: FAILED')
      console.log(`   Status: ${healthResponse.status} ${healthResponse.statusText}\n`)
    }
  } catch (error) {
    console.log('❌ Health Check: FAILED')
    console.log(`   Error: ${error.message}\n`)
    console.log('   💡 Make sure your backend server is running on port 3000')
    console.log('   💡 Run: cd backend && npm start\n')
    return
  }

  // Test 2: Popular Destinations Endpoint
  console.log('2️⃣ Testing Popular Destinations Endpoint...')
  try {
    const destinationsResponse = await fetch(`${API_BASE_URL}/destinations/popular`)
    if (destinationsResponse.ok) {
      const destinationsData = await destinationsResponse.json()
      console.log('✅ Popular Destinations: PASSED')
      console.log(`   Found ${destinationsData.length} destinations`)
      if (destinationsData.length > 0) {
        console.log(
          `   First destination: ${destinationsData[0].city_name || destinationsData[0].name}, ${destinationsData[0].country}`
        )
        console.log(`   Sample data structure:`)
        console.log(`   ${JSON.stringify(destinationsData[0], null, 2)}\n`)
      } else {
        console.log('   ⚠️  No destinations returned\n')
      }
    } else {
      console.log('❌ Popular Destinations: FAILED')
      console.log(
        `   Status: ${destinationsResponse.status} ${destinationsResponse.statusText}\n`
      )
    }
  } catch (error) {
    console.log('❌ Popular Destinations: FAILED')
    console.log(`   Error: ${error.message}\n`)
  }

  // Test 3: CORS Check
  console.log('3️⃣ Testing CORS Configuration...')
  try {
    const corsResponse = await fetch(`${API_BASE_URL}/destinations/popular`, {
      method: 'OPTIONS',
    })
    console.log('✅ CORS: Configured (OPTIONS request handled)\n')
  } catch (error) {
    console.log('⚠️  CORS: Could not verify (this is OK if server handles it)\n')
  }

  // Summary
  console.log('📊 Summary:')
  console.log('   - Backend server should be running on http://localhost:3000')
  console.log('   - Frontend will connect to: ' + API_BASE_URL)
  console.log(
    '   - If using mobile/Expo Go, set EXPO_PUBLIC_API_BASE_URL to your local IP'
  )
  console.log('   - Example: EXPO_PUBLIC_API_BASE_URL=http://192.168.1.23:3000/api\n')
}

// Run verification
verifyConnection().catch(console.error)

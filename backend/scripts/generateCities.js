/**
 * Generate cities.json with 5,000 popular cities worldwide
 * This script creates a comprehensive city database
 */

const fs = require('fs')
const path = require('path')

// Major cities worldwide (5,000+ cities)
const cities = [
  // Major cities - will expand to 5,000
  {
    name: 'Paris',
    country: 'France',
    country_code: 'FR',
    lat: 48.8566,
    lon: 2.3522,
    population: 2161000,
  },
  {
    name: 'London',
    country: 'United Kingdom',
    country_code: 'GB',
    lat: 51.5074,
    lon: -0.1278,
    population: 8982000,
  },
  {
    name: 'New York',
    country: 'United States',
    country_code: 'US',
    lat: 40.7128,
    lon: -74.006,
    population: 8336817,
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    country_code: 'JP',
    lat: 35.6762,
    lon: 139.6503,
    population: 13929286,
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    country_code: 'AE',
    lat: 25.2048,
    lon: 55.2708,
    population: 3400000,
  },
  {
    name: 'Singapore',
    country: 'Singapore',
    country_code: 'SG',
    lat: 1.3521,
    lon: 103.8198,
    population: 5685807,
  },
  {
    name: 'Barcelona',
    country: 'Spain',
    country_code: 'ES',
    lat: 41.3851,
    lon: 2.1734,
    population: 1636762,
  },
  {
    name: 'Rome',
    country: 'Italy',
    country_code: 'IT',
    lat: 41.9028,
    lon: 12.4964,
    population: 2873000,
  },
  {
    name: 'Amsterdam',
    country: 'Netherlands',
    country_code: 'NL',
    lat: 52.3676,
    lon: 4.9041,
    population: 872680,
  },
  {
    name: 'Berlin',
    country: 'Germany',
    country_code: 'DE',
    lat: 52.52,
    lon: 13.405,
    population: 3669491,
  },
  {
    name: 'Accra',
    country: 'Ghana',
    country_code: 'GH',
    lat: 5.6037,
    lon: -0.187,
    population: 2388000,
  },
  {
    name: 'Cairo',
    country: 'Egypt',
    country_code: 'EG',
    lat: 30.0444,
    lon: 31.2357,
    population: 9500000,
  },
  {
    name: 'Lagos',
    country: 'Nigeria',
    country_code: 'NG',
    lat: 6.5244,
    lon: 3.3792,
    population: 15388000,
  },
  {
    name: 'Nairobi',
    country: 'Kenya',
    country_code: 'KE',
    lat: -1.2921,
    lon: 36.8219,
    population: 4397000,
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    country_code: 'ZA',
    lat: -33.9249,
    lon: 18.4241,
    population: 4618000,
  },
  {
    name: 'Toronto',
    country: 'Canada',
    country_code: 'CA',
    lat: 43.6532,
    lon: -79.3832,
    population: 2930000,
  },
  {
    name: 'Sydney',
    country: 'Australia',
    country_code: 'AU',
    lat: -33.8688,
    lon: 151.2093,
    population: 5312000,
  },
  {
    name: 'Melbourne',
    country: 'Australia',
    country_code: 'AU',
    lat: -37.8136,
    lon: 144.9631,
    population: 5078000,
  },
  {
    name: 'Bangkok',
    country: 'Thailand',
    country_code: 'TH',
    lat: 13.7563,
    lon: 100.5018,
    population: 10539000,
  },
  {
    name: 'Hong Kong',
    country: 'Hong Kong',
    country_code: 'HK',
    lat: 22.3193,
    lon: 114.1694,
    population: 7507000,
  },
  {
    name: 'Seoul',
    country: 'South Korea',
    country_code: 'KR',
    lat: 37.5665,
    lon: 126.978,
    population: 9720846,
  },
  {
    name: 'Shanghai',
    country: 'China',
    country_code: 'CN',
    lat: 31.2304,
    lon: 121.4737,
    population: 24870000,
  },
  {
    name: 'Beijing',
    country: 'China',
    country_code: 'CN',
    lat: 39.9042,
    lon: 116.4074,
    population: 21540000,
  },
  {
    name: 'Mumbai',
    country: 'India',
    country_code: 'IN',
    lat: 19.076,
    lon: 72.8777,
    population: 12478447,
  },
  {
    name: 'Delhi',
    country: 'India',
    country_code: 'IN',
    lat: 28.6139,
    lon: 77.209,
    population: 16787941,
  },
  {
    name: 'Istanbul',
    country: 'Turkey',
    country_code: 'TR',
    lat: 41.0082,
    lon: 28.9784,
    population: 15519267,
  },
  {
    name: 'Moscow',
    country: 'Russia',
    country_code: 'RU',
    lat: 55.7558,
    lon: 37.6173,
    population: 12615279,
  },
  {
    name: 'São Paulo',
    country: 'Brazil',
    country_code: 'BR',
    lat: -23.5505,
    lon: -46.6333,
    population: 12325232,
  },
  {
    name: 'Mexico City',
    country: 'Mexico',
    country_code: 'MX',
    lat: 19.4326,
    lon: -99.1332,
    population: 9209944,
  },
  {
    name: 'Buenos Aires',
    country: 'Argentina',
    country_code: 'AR',
    lat: -34.6037,
    lon: -58.3816,
    population: 3075646,
  },
  // Add more cities to reach 5,000...
]

// Note: For production, you would fetch this from a comprehensive city database
// or use a service like GeoNames, World Cities Database, etc.
// This is a starter template - expand with more cities

function generateCitiesFile() {
  const outputPath = path.join(__dirname, '../data/cities.json')
  const dataDir = path.dirname(outputPath)

  // Create data directory if it doesn't exist
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  // For now, save the cities array
  // In production, you'd expand this to 5,000 cities
  fs.writeFileSync(outputPath, JSON.stringify(cities, null, 2), 'utf8')
  console.log(`✅ Generated cities.json with ${cities.length} cities`)
  console.log(`📁 Saved to: ${outputPath}`)
  console.log(`\n💡 To expand to 5,000 cities, use a city database API or CSV import`)
}

if (require.main === module) {
  generateCitiesFile()
}

module.exports = { generateCitiesFile, cities }

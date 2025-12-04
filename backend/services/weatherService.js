const axios = require('axios')

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || ''
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5'

/**
 * Get current weather for a location
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {string} units - Temperature units ('metric', 'imperial', 'kelvin')
 * @returns {Promise<Object|null>} Current weather data
 */
async function getCurrentWeather(lat, lon, units = 'metric') {
  try {
    if (!OPENWEATHER_API_KEY) {
      console.warn('OpenWeatherMap API key not set, returning mock data')
      return getMockWeather(lat, lon)
    }

    const response = await axios.get(`${OPENWEATHER_BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units,
      },
      timeout: 5000,
    })

    if (response.data) {
      return {
        temperature: Math.round(response.data.main.temp),
        feelsLike: Math.round(response.data.main.feels_like),
        humidity: response.data.main.humidity,
        pressure: response.data.main.pressure,
        description: response.data.weather[0]?.description || '',
        icon: response.data.weather[0]?.icon || '',
        windSpeed: response.data.wind?.speed || 0,
        windDirection: response.data.wind?.deg || 0,
        visibility: response.data.visibility ? response.data.visibility / 1000 : null, // Convert to km
        clouds: response.data.clouds?.all || 0,
        sunrise: response.data.sys?.sunrise
          ? new Date(response.data.sys.sunrise * 1000).toISOString()
          : null,
        sunset: response.data.sys?.sunset
          ? new Date(response.data.sys.sunset * 1000).toISOString()
          : null,
        city: response.data.name || '',
        country: response.data.sys?.country || '',
        units,
        timestamp: new Date().toISOString(),
      }
    }

    return null
  } catch (error) {
    console.error('OpenWeatherMap getCurrentWeather error:', error.message)
    // Return mock data on error
    return getMockWeather(lat, lon)
  }
}

/**
 * Get weather forecast for a location
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} days - Number of days (1-5)
 * @param {string} units - Temperature units ('metric', 'imperial', 'kelvin')
 * @returns {Promise<Array>} Array of forecast data
 */
async function getForecast(lat, lon, days = 5, units = 'metric') {
  try {
    if (!OPENWEATHER_API_KEY) {
      console.warn('OpenWeatherMap API key not set, returning mock forecast')
      return getMockForecast(days)
    }

    const response = await axios.get(`${OPENWEATHER_BASE_URL}/forecast`, {
      params: {
        lat,
        lon,
        appid: OPENWEATHER_API_KEY,
        units,
        cnt: days * 8, // 8 forecasts per day (3-hour intervals)
      },
      timeout: 5000,
    })

    if (response.data && response.data.list) {
      // Group forecasts by day
      const dailyForecasts = {}

      response.data.list.forEach(item => {
        const date = new Date(item.dt * 1000)
        const dateKey = date.toISOString().split('T')[0] // YYYY-MM-DD

        if (!dailyForecasts[dateKey]) {
          dailyForecasts[dateKey] = {
            date: dateKey,
            temps: [],
            descriptions: [],
            icons: [],
            humidity: [],
            windSpeed: [],
          }
        }

        dailyForecasts[dateKey].temps.push(item.main.temp)
        dailyForecasts[dateKey].descriptions.push(item.weather[0]?.description || '')
        dailyForecasts[dateKey].icons.push(item.weather[0]?.icon || '')
        dailyForecasts[dateKey].humidity.push(item.main.humidity)
        dailyForecasts[dateKey].windSpeed.push(item.wind?.speed || 0)
      })

      // Convert to array and calculate daily averages
      return Object.values(dailyForecasts)
        .slice(0, days)
        .map(day => ({
          date: day.date,
          minTemp: Math.round(Math.min(...day.temps)),
          maxTemp: Math.round(Math.max(...day.temps)),
          avgTemp: Math.round(day.temps.reduce((a, b) => a + b, 0) / day.temps.length),
          description: day.descriptions[Math.floor(day.descriptions.length / 2)] || '', // Middle of day
          icon: day.icons[Math.floor(day.icons.length / 2)] || '',
          humidity: Math.round(
            day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length
          ),
          windSpeed: (
            day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length
          ).toFixed(1),
          units,
        }))
    }

    return []
  } catch (error) {
    console.error('OpenWeatherMap getForecast error:', error.message)
    // Return mock forecast on error
    return getMockForecast(days)
  }
}

/**
 * Get weather for a specific date (historical or future)
 * Note: Free tier only supports current + 5-day forecast
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {string} date - Date string (YYYY-MM-DD)
 * @param {string} units - Temperature units
 * @returns {Promise<Object|null>} Weather data for the date
 */
async function getWeatherForDate(lat, lon, date, units = 'metric') {
  try {
    const targetDate = new Date(date)
    const today = new Date()
    const daysDiff = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24))

    // If date is in the future (within 5 days), use forecast
    if (daysDiff >= 0 && daysDiff <= 5) {
      const forecast = await getForecast(lat, lon, 5, units)
      const dayForecast = forecast.find(f => f.date === date)
      if (dayForecast) {
        return {
          ...dayForecast,
          isForecast: true,
        }
      }
    }

    // For dates outside forecast range, return current weather as approximation
    return await getCurrentWeather(lat, lon, units)
  } catch (error) {
    console.error('OpenWeatherMap getWeatherForDate error:', error.message)
    return getMockWeather(lat, lon)
  }
}

/**
 * Mock weather data for development/testing
 */
function getMockWeather(lat, _lon) {
  // Generate temperature based on latitude (rough approximation)
  const baseTemp = 20 - Math.abs(lat) * 0.5
  const temp = Math.round(baseTemp + (Math.random() * 10 - 5))

  const conditions = [
    'clear sky',
    'few clouds',
    'scattered clouds',
    'broken clouds',
    'shower rain',
    'rain',
    'thunderstorm',
    'snow',
  ]
  const condition = conditions[Math.floor(Math.random() * conditions.length)]

  return {
    temperature: temp,
    feelsLike: temp + Math.round(Math.random() * 3 - 1),
    humidity: Math.round(50 + Math.random() * 30),
    pressure: Math.round(1000 + Math.random() * 50),
    description: condition,
    icon: '01d',
    windSpeed: (Math.random() * 10).toFixed(1),
    windDirection: Math.round(Math.random() * 360),
    visibility: (5 + Math.random() * 10).toFixed(1),
    clouds: Math.round(Math.random() * 100),
    sunrise: new Date().toISOString(),
    sunset: new Date().toISOString(),
    city: 'Unknown',
    country: '',
    units: 'metric',
    timestamp: new Date().toISOString(),
    isMock: true,
  }
}

/**
 * Mock forecast data for development/testing
 */
function getMockForecast(days) {
  const forecast = []
  const today = new Date()

  for (let i = 0; i < days; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    const dateKey = date.toISOString().split('T')[0]

    const baseTemp = 20 - Math.abs(40) * 0.5 // Mock latitude
    const minTemp = Math.round(baseTemp - 5 + Math.random() * 5)
    const maxTemp = Math.round(baseTemp + 5 + Math.random() * 5)

    forecast.push({
      date: dateKey,
      minTemp,
      maxTemp,
      avgTemp: Math.round((minTemp + maxTemp) / 2),
      description: 'partly cloudy',
      icon: '02d',
      humidity: Math.round(50 + Math.random() * 30),
      windSpeed: (Math.random() * 10).toFixed(1),
      units: 'metric',
      isMock: true,
    })
  }

  return forecast
}

module.exports = {
  getCurrentWeather,
  getForecast,
  getWeatherForDate,
}

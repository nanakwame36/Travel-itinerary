# 🌤️ Weather & 💰 Currency API Documentation

## ✅ Implementation Complete!

Both Weather and Currency APIs have been fully implemented and are ready to use.

---

## 🌤️ Weather API

### Endpoints

#### 1. Get Current Weather

```
GET /api/weather/current?lat=40.7128&lon=-74.0060&units=metric
```

**Query Parameters:**

- `lat` (required) - Latitude
- `lon` (required) - Longitude
- `units` (optional) - Temperature units: `metric` (default), `imperial`, or `kelvin`

**Response:**

```json
{
  "temperature": 22,
  "feelsLike": 21,
  "humidity": 65,
  "pressure": 1013,
  "description": "clear sky",
  "icon": "01d",
  "windSpeed": 3.5,
  "windDirection": 180,
  "visibility": 10,
  "clouds": 0,
  "sunrise": "2025-11-27T06:30:00.000Z",
  "sunset": "2025-11-27T17:45:00.000Z",
  "city": "New York",
  "country": "US",
  "units": "metric",
  "timestamp": "2025-11-27T12:00:00.000Z"
}
```

#### 2. Get Weather Forecast

```
GET /api/weather/forecast?lat=40.7128&lon=-74.0060&days=5&units=metric
```

**Query Parameters:**

- `lat` (required) - Latitude
- `lon` (required) - Longitude
- `days` (optional) - Number of days (1-5, default: 5)
- `units` (optional) - Temperature units

**Response:**

```json
{
  "location": { "lat": 40.7128, "lon": -74.006 },
  "forecast": [
    {
      "date": "2025-11-28",
      "minTemp": 18,
      "maxTemp": 25,
      "avgTemp": 22,
      "description": "partly cloudy",
      "icon": "02d",
      "humidity": 70,
      "windSpeed": 4.2,
      "units": "metric"
    }
  ],
  "units": "metric"
}
```

#### 3. Get Weather for Specific Date

```
GET /api/weather/date?lat=40.7128&lon=-74.0060&date=2025-12-01&units=metric
```

**Query Parameters:**

- `lat` (required) - Latitude
- `lon` (required) - Longitude
- `date` (required) - Date in YYYY-MM-DD format
- `units` (optional) - Temperature units

**Response:** Same as current weather response

---

## 💰 Currency API

### Endpoints

#### 1. Get Exchange Rate

```
GET /api/currency/rate?from=USD&to=EUR
```

**Query Parameters:**

- `from` (required) - Base currency code (e.g., USD, EUR, GBP)
- `to` (required) - Target currency code

**Response:**

```json
{
  "from": "USD",
  "to": "EUR",
  "rate": 0.85,
  "lastUpdated": "2025-11-27T12:00:00.000Z",
  "source": "exchangerate-api-free"
}
```

#### 2. Convert Currency

```
GET /api/currency/convert?amount=100&from=USD&to=EUR
```

**Query Parameters:**

- `amount` (required) - Amount to convert
- `from` (required) - Base currency code
- `to` (required) - Target currency code

**Response:**

```json
{
  "amount": 100,
  "from": "USD",
  "to": "EUR",
  "convertedAmount": "85.00",
  "rate": 0.85,
  "lastUpdated": "2025-11-27T12:00:00.000Z",
  "source": "exchangerate-api-free"
}
```

#### 3. Get All Exchange Rates

```
GET /api/currency/rates?base=USD
```

**Query Parameters:**

- `base` (optional) - Base currency code (default: USD)

**Response:**

```json
{
  "base": "USD",
  "rates": {
    "EUR": 0.85,
    "GBP": 0.73,
    "JPY": 110,
    "CAD": 1.25
  },
  "lastUpdated": "2025-11-27T12:00:00.000Z",
  "source": "exchangerate-api-free"
}
```

#### 4. Get Currency by Country

```
GET /api/currency/country?code=US
```

**Query Parameters:**

- `code` (required) - ISO country code (e.g., US, GB, FR)

**Response:**

```json
{
  "countryCode": "US",
  "currency": "USD",
  "symbol": "$"
}
```

---

## 🔑 API Keys Setup

### Weather API (OpenWeatherMap)

1. **Sign up for free account:**
   - Go to: https://openweathermap.org/api
   - Create account (free tier: 1,000 calls/day)

2. **Get API key:**
   - Go to API Keys section
   - Copy your API key

3. **Add to `.env` file:**

   ```env
   OPENWEATHER_API_KEY=your_api_key_here
   ```

4. **Restart backend server:**
   ```bash
   cd backend
   node server.js
   ```

**Note:** Without API key, the service will return mock data for development.

### Currency API (exchangerate-api.com)

**Option 1: Free (No Key Required)**

- Works immediately without setup
- Limited to 1,500 requests/month
- Uses public endpoint

**Option 2: With Free API Key (Recommended)**

1. **Sign up:**
   - Go to: https://www.exchangerate-api.com/
   - Create free account (1,500 requests/month)

2. **Get API key:**
   - Copy your API key from dashboard

3. **Add to `.env` file:**

   ```env
   EXCHANGERATE_API_KEY=your_api_key_here
   ```

4. **Restart backend server**

**Note:** Without API key, the service uses the free public endpoint. With key, you get higher limits and better reliability.

---

## 📝 Example Usage

### Frontend Example (React Native)

```javascript
// Get current weather
const getWeather = async (lat, lon) => {
  const response = await fetch(
    `http://localhost:3000/api/weather/current?lat=${lat}&lon=${lon}&units=metric`
  )
  const weather = await response.json()
  console.log('Current temperature:', weather.temperature)
}

// Convert currency
const convertCurrency = async (amount, from, to) => {
  const response = await fetch(
    `http://localhost:3000/api/currency/convert?amount=${amount}&from=${from}&to=${to}`
  )
  const result = await response.json()
  console.log(`${amount} ${from} = ${result.convertedAmount} ${to}`)
}

// Get currency for country
const getCountryCurrency = async countryCode => {
  const response = await fetch(
    `http://localhost:3000/api/currency/country?code=${countryCode}`
  )
  const currency = await response.json()
  console.log(`${countryCode} uses ${currency.currency} (${currency.symbol})`)
}
```

---

## 🎯 Use Cases

### Weather API

- ✅ Show current weather on destination cards
- ✅ Display weather forecast for trip dates
- ✅ Suggest packing items based on weather
- ✅ Show weather in itinerary details

### Currency API

- ✅ Convert prices to user's currency
- ✅ Show local currency for destinations
- ✅ Calculate trip budgets
- ✅ Display currency in trip details

---

## 🚀 Next Steps

1. **Add API keys to `.env`** (optional, works with mock data)
2. **Test endpoints** using Postman or browser
3. **Integrate in frontend** components
4. **Add weather/currency displays** to destination cards
5. **Show currency conversion** in trip budgets

---

## 📊 Rate Limits

| API              | Free Tier         | Paid Tier       |
| ---------------- | ----------------- | --------------- |
| OpenWeatherMap   | 1,000 calls/day   | $40/month       |
| exchangerate-api | 1,500 calls/month | Free (with key) |

**Recommendation:** Start with free tiers, upgrade only if needed.

---

## ✅ Status

- ✅ Weather service implemented
- ✅ Currency service implemented
- ✅ Routes and controllers created
- ✅ Mock data fallback for development
- ✅ Error handling included
- ✅ Ready to use!

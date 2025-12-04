# 🗄️ Cache Management Guide

## ✅ What's Been Implemented

### 1. Metro Bundler Cache Configuration

- **File:** `metro.config.js`
- **Features:**
  - Configurable cache stores
  - Version-based cache invalidation
  - Reset cache option
  - Hermes transformer for better performance

### 2. Application-Level Caching

- **File:** `src/utils/cacheUtils.js`
- **Features:**
  - AsyncStorage-based caching
  - TTL (Time To Live) per category
  - Version-based cache keys
  - Automatic expiry handling
  - Cache statistics

### 3. API Caching

- **Updated:** `src/api/trips.js` and `src/api/destinations.js`
- **Features:**
  - Automatic caching of GET requests
  - Cache busting for force refresh
  - Cache invalidation on POST/PUT/DELETE
  - Offline support (returns stale cache if network fails)

## 📋 Cache TTL (Time To Live)

| Category     | TTL        | Reason                            |
| ------------ | ---------- | --------------------------------- |
| Destinations | 1 hour     | Rarely changes                    |
| Trips        | 5 minutes  | User-specific, changes frequently |
| Weather      | 30 minutes | Updates regularly                 |
| Currency     | 1 hour     | Changes daily                     |
| Search       | 10 minutes | Dynamic queries                   |

## 🔧 Usage

### Clear All Cache

```javascript
import { clearAllCache } from './src/utils/cacheUtils'

// Clear everything
await clearAllCache()
```

### Clear Specific Cache

```javascript
import { clearCache } from './src/utils/cacheUtils'

// Clear specific entry
await clearCache('fetch_http://localhost:3000/api/destinations/popular')
```

### Force Refresh (Bypass Cache)

```javascript
import { getUserTrips } from './src/api/trips'

// Force refresh, bypass cache
const trips = await getUserTrips(userId, { forceRefresh: true })
```

### Get Cache Statistics

```javascript
import { getCacheStats } from './src/utils/cacheUtils'

const stats = await getCacheStats()
console.log(stats)
// {
//   totalEntries: 15,
//   validEntries: 12,
//   expiredEntries: 3,
//   totalSize: 45678,
//   sizeKB: "44.61"
// }
```

## 🚀 Cache Busting Strategies

### 1. Version-Based Cache Keys

- Cache keys include version number
- Increment `CACHE_VERSION` in `cacheUtils.js` to invalidate all caches
- Useful for app updates

### 2. Timestamp-Based Busting

- URLs get `?_t=timestamp` parameter for force refresh
- Used when `forceRefresh: true`

### 3. Manual Invalidation

- Clear cache after mutations (POST/PUT/DELETE)
- Automatically done in API functions

### 4. TTL-Based Expiry

- Automatic expiry based on category TTL
- Expired entries are removed on access

## 📝 NPM Scripts

```bash
# Start with cleared cache
npm run start:clear

# Start with reset cache (more aggressive)
npm run start:reset

# Start web with cleared cache
npm run web:clear

# Clear application cache (from app code)
# Use clearAllCache() function
```

## 🔄 Metro Bundler Cache

### Clear Metro Cache

```bash
# Method 1: Use flag
npx expo start --clear

# Method 2: Use script
npm run start:clear

# Method 3: Manual
rm -rf .expo
rm -rf node_modules/.cache
npx expo start
```

### Reset All Caches

```bash
# Most aggressive - clears everything
npm run start:reset

# Or manually:
rm -rf .expo
rm -rf node_modules/.cache
rm -rf node_modules/.metro
npx expo start --clear --reset-cache
```

## 🎯 Best Practices

### 1. Use Appropriate TTL

- Long TTL for static data (destinations, currency)
- Short TTL for dynamic data (trips, search)

### 2. Invalidate on Mutations

- Always clear cache after creating/updating/deleting
- Already implemented in API functions

### 3. Force Refresh When Needed

- User-initiated refresh actions
- After important updates
- When data seems stale

### 4. Monitor Cache Size

- Use `getCacheStats()` periodically
- Clear if cache gets too large
- Consider implementing cache size limits

## 🔍 Debugging Cache Issues

### Check Cache Contents

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage'

// Get all cache keys
const keys = await AsyncStorage.getAllKeys()
const cacheKeys = keys.filter(k => k.startsWith('app_cache_'))
console.log('Cache keys:', cacheKeys)

// Get specific cache entry
const data = await AsyncStorage.getItem('app_cache_1.0.0_fetch_...')
console.log('Cached data:', JSON.parse(data))
```

### Clear Cache Programmatically

```javascript
// In your app (e.g., Settings screen)
import { clearAllCache, getCacheStats } from '../utils/cacheUtils'

const handleClearCache = async () => {
  const stats = await getCacheStats()
  console.log('Before:', stats)

  await clearAllCache()

  const afterStats = await getCacheStats()
  console.log('After:', afterStats)
}
```

## 📊 Cache Performance

### Benefits

- ✅ Faster load times (cached responses)
- ✅ Offline support (stale cache fallback)
- ✅ Reduced API calls
- ✅ Better user experience

### Trade-offs

- ⚠️ Memory usage (stored in AsyncStorage)
- ⚠️ Stale data if TTL too long
- ⚠️ Need to manage invalidation

## 🔐 Cache Version Management

To invalidate all caches after an app update:

1. **Update version in `cacheUtils.js`:**

   ```javascript
   const CACHE_VERSION = '1.0.1' // Increment this
   ```

2. **Or clear cache on app update:**

   ```javascript
   import { clearAllCache } from './src/utils/cacheUtils'

   // On app version change
   const currentVersion = '1.0.1'
   const storedVersion = await AsyncStorage.getItem('app_version')

   if (storedVersion !== currentVersion) {
     await clearAllCache()
     await AsyncStorage.setItem('app_version', currentVersion)
   }
   ```

## ✅ Status

- ✅ Metro cache configuration
- ✅ Application-level caching
- ✅ API caching with TTL
- ✅ Cache busting utilities
- ✅ Cache invalidation on mutations
- ✅ Cache statistics
- ✅ NPM scripts for cache management

---

## 🚀 Quick Reference

**Clear Metro Cache:**

```bash
npx expo start --clear
```

**Clear App Cache (from code):**

```javascript
import { clearAllCache } from './src/utils/cacheUtils'
await clearAllCache()
```

**Force Refresh API:**

```javascript
const data = await getPopularDestinations({ forceRefresh: true })
```

**Check Cache Stats:**

```javascript
const stats = await getCacheStats()
```

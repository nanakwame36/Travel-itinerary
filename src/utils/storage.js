import AsyncStorage from '@react-native-async-storage/async-storage'

const TRIPS_KEY = '@travel_trips'

export const saveTrips = async trips => {
  try {
    const jsonValue = JSON.stringify(trips)
    await AsyncStorage.setItem(TRIPS_KEY, jsonValue)
  } catch (e) {
    console.error('Error saving trips:', e)
  }
}

export const loadTrips = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(TRIPS_KEY)
    return jsonValue != null ? JSON.parse(jsonValue) : []
  } catch (e) {
    console.error('Error loading trips:', e)
    return []
  }
}

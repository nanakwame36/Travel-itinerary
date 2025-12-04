import { saveTrips, loadTrips } from '../src/utils/storage'

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
}))

describe('Storage Utils', () => {
  it('should save trips', async () => {
    const trips = [
      {
        id: '1',
        name: 'Test Trip',
        destination: 'Paris',
        startDate: '2024-06-01',
        endDate: '2024-06-07',
        activities: [],
      },
    ]

    await saveTrips(trips)
    expect(
      require('@react-native-async-storage/async-storage').setItem
    ).toHaveBeenCalled()
  })

  it('should load trips', async () => {
    const trips = await loadTrips()
    expect(Array.isArray(trips)).toBe(true)
  })
})

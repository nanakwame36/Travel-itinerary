import { render } from '@testing-library/react-native'
import React from 'react'

import DashboardStats from '../src/components/DashboardStats'

describe('DashboardStats', () => {
  const mockTrips = [
    {
      id: '1',
      name: 'Trip 1',
      destination: 'Paris',
      startDate: '2024-12-01',
      endDate: '2024-12-07',
      activities: [{ id: 'a1' }, { id: 'a2' }],
    },
    {
      id: '2',
      name: 'Trip 2',
      destination: 'Tokyo',
      startDate: '2024-11-01',
      endDate: '2024-11-05',
      activities: [{ id: 'a3' }],
    },
  ]

  it('displays total trips count', () => {
    const { getByText } = render(<DashboardStats trips={mockTrips} />)
    expect(getByText('2')).toBeTruthy()
    expect(getByText('Total Trips')).toBeTruthy()
  })

  it('displays total activities count', () => {
    const { getByText } = render(<DashboardStats trips={mockTrips} />)
    expect(getByText('3')).toBeTruthy()
    expect(getByText('Activities')).toBeTruthy()
  })
})

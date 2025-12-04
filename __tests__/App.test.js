import { render, waitFor } from '@testing-library/react-native'
import React from 'react'

import App from '../App'

describe('App', () => {
  it('renders without crashing', async () => {
    const { getByText } = render(<App />)
    // Check if the empty state appears (when no trips exist)
    await waitFor(() => {
      expect(getByText('No trips yet')).toBeTruthy()
    })
  })
})

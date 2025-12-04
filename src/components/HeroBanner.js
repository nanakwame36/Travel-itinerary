import React, { useEffect, useState } from 'react'
import { View, ImageBackground, ActivityIndicator, TouchableOpacity } from 'react-native'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { UNSPLASH_ACCESS_KEY } from '@env'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

export default function HeroBanner({ onStart }) {
  const { theme } = useTheme()
  const [heroImage, setHeroImage] = useState(null)
  const [loading, setLoading] = useState(true)

  const morningQueries = 'scenic landscape sunrise travel'
  const eveningQueries = 'city skyline night travel'

  useEffect(() => {
    async function fetchHero() {
      const hour = new Date().getHours()
      const query = hour >= 16 || hour < 5 ? eveningQueries : morningQueries

      try {
        const res = await fetch(
          `https://api.unsplash.com/photos/random?query=${query}&orientation=portrait&client_id=${UNSPLASH_ACCESS_KEY}`
        )

        if (!res.ok) throw new Error('API limit or network issue')

        const data = await res.json()
        setHeroImage({ uri: data.urls.regular })
      } catch (err) {
        // fallback
        const fallback =
          query === eveningQueries
            ? require('../assets/hero/city_default.jpg')
            : require('../assets/hero/scenic_default.jpg')
        setHeroImage(fallback)
      }
      setLoading(false)
    }

    fetchHero()
  }, [])

  if (loading || !heroImage) {
    return (
      <View style={{ height: 300, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.palette.primary} size="large" />
      </View>
    )
  }

  return (
    <ImageBackground
      source={heroImage}
      style={{
        height: 320,
        justifyContent: 'flex-end',
        padding: 24,
      }}
      imageStyle={{ opacity: 0.92 }}
    >
      <SafeText style={{ ...typography.h1, color: '#fff' }}>Where to next?</SafeText>

      <SafeText style={{ ...typography.body, color: '#eee', marginTop: 4 }}>
        Discover destinations curated by AI.
      </SafeText>

      <TouchableOpacity
        onPress={onStart}
        style={{
          backgroundColor: theme.palette.primary,
          paddingVertical: 12,
          paddingHorizontal: 20,
          borderRadius: 14,
          marginTop: 18,
          alignSelf: 'flex-start',
        }}
      >
        <SafeText style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
          Start Planning
        </SafeText>
      </TouchableOpacity>
    </ImageBackground>
  )
}


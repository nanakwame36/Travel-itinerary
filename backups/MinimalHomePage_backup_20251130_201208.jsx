import React, { useRef, useMemo } from 'react'
import { View, StyleSheet, ScrollView, Dimensions, Platform } from 'react-native'

import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import MinimalCTASection from '../components/MinimalCTASection'
import MinimalDestinationsSection from '../components/MinimalDestinationsSection'
import MinimalFooter from '../components/MinimalFooter'
import PremiumSearchModule from '../components/PremiumSearchModule'
import { initSmoothScroll, setupScrollAnimations } from '../utils/smoothScroll'
import { spacing } from '../utils/typography'
import '../styles/globalStyles'

const { width } = Dimensions.get('window')
const isMobile = width < 768

/**
 * Premium Minimal Luxury Homepage
 * Clean, elegant, Airbnb-style design with high whitespace
 */
export default function MinimalHomePage({ navigation }) {
  const scrollViewRef = useRef(null)

  // Initialize smooth scrolling
  React.useEffect(() => {
    if (Platform.OS === 'web') {
      initSmoothScroll()
      setTimeout(() => {
        setupScrollAnimations()
      }, 500)
    }
  }, [])

  // Memoized handlers
  const handleSearch = useMemo(
    () => searchData => {
      // Search button now shows activities inline, doesn't navigate
      // This handler is kept for compatibility but won't be called
      console.log('Search data (inline):', searchData)
    },
    []
  )

  const handleDestinationPress = useMemo(
    () => destination => {
      // When clicking a destination card, navigate to CreateTrip with that destination
      if (navigation) {
        navigation.navigate('CreateTrip', { destination })
      }
    },
    [navigation]
  )

  const handleGenerateTrip = useMemo(
    () => () => {
      // Generate My Trip navigates to CreateTrip for AI itinerary generation
      if (navigation) {
        navigation.navigate('CreateTrip')
      }
    },
    [navigation]
  )

  return (
    <View style={styles.container}>
      {/* App Header */}
      <AppHeader navigation={navigation} />

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        decelerationRate="normal"
        bounces={true}
        contentContainerStyle={
          Platform.OS === 'web' ? { paddingBottom: spacing.xxxl } : { paddingBottom: 80 } // Space for bottom navigation on mobile
        }
      >
        {/* Discover Destinations Section - Moved to top */}
        <MinimalDestinationsSection onDestinationPress={handleDestinationPress} />

        {/* Premium Search Module */}
        <PremiumSearchModule onSearch={handleSearch} />

        {/* AI Trip Generator CTA */}
        <MinimalCTASection onGenerateTrip={handleGenerateTrip} />

        {/* Footer */}
        <MinimalFooter />
      </ScrollView>

      {/* Bottom Navigation (Mobile only) */}
      {Platform.OS !== 'web' && <BottomNavigation />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
})

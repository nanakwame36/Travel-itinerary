import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, Platform } from 'react-native'

import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import IntroductionModal from '../components/IntroductionModal'
import SafeText from '../components/SafeText'
import { useIntroduction } from '../hooks/useIntroduction'
import useTheme from '../hooks/useTheme'
import { typography, spacing } from '../utils/typography'

export default function WishlistScreen({ navigation }) {
  const { showIntro, markAsSeen } = useIntroduction('wishlist')
  const [showModal, setShowModal] = useState(showIntro)
  const { theme } = useTheme()

  useEffect(() => {
    // Defer to avoid setState in effect
    setTimeout(() => {
      setShowModal(showIntro)
    }, 0)
  }, [showIntro])

  const handleGotIt = () => {
    markAsSeen()
    setShowModal(false)
  }

  // Safety check: ensure theme and gradient exist
  const gradientColors = theme?.gradient || ['#1A1A1D', '#1A1A1D']

  return (
    <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
      {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
      <ScrollView
        style={styles.content}
        contentContainerStyle={Platform.OS !== 'web' ? { paddingBottom: 80 } : undefined}
      >
        <View style={styles.innerContent}>
          <SafeText style={styles.title}>Wishlist</SafeText>
          <SafeText style={styles.subtitle}>
            Your saved activities and destinations
          </SafeText>
          {/* TODO: Add wishlist content */}
        </View>
      </ScrollView>
      {Platform.OS !== 'web' && <BottomNavigation />}

      <IntroductionModal
        visible={showModal}
        onClose={handleGotIt}
        onGotIt={handleGotIt}
        title="Wishlist"
        icon="heart"
        description="Save your favorite activities and destinations to your wishlist. Access them anytime to plan your perfect trip."
        features={[
          'Save activities you want to try',
          'Bookmark destinations for later',
          'Organize your travel bucket list',
          'Quick access to your favorites',
        ]}
      />
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  innerContent: {
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: '#666',
    marginBottom: spacing.lg,
  },
})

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

export default function MessagesScreen({ navigation }) {
  const { theme } = useTheme()
  const { showIntro, markAsSeen } = useIntroduction('messages')
  const [showModal, setShowModal] = useState(showIntro)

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

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
      {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
      <ScrollView
        style={styles.content}
        contentContainerStyle={Platform.OS !== 'web' ? { paddingBottom: 80 } : undefined}
      >
        <View style={styles.innerContent}>
          <SafeText style={styles.title}>Messages</SafeText>
          <SafeText style={styles.subtitle}>
            Your conversations and notifications
          </SafeText>
          {/* TODO: Add messages content */}
        </View>
      </ScrollView>
      {Platform.OS !== 'web' && <BottomNavigation />}

      <IntroductionModal
        visible={showModal}
        onClose={handleGotIt}
        onGotIt={handleGotIt}
        title="Messages"
        icon="chatbubbles"
        description="Stay connected with travel updates, trip notifications, and important messages about your upcoming adventures."
        features={[
          'Receive trip updates and reminders',
          'Get notifications about your bookings',
          'Stay informed about travel changes',
          'Access important travel communications',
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

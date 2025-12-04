import React, { useState, useEffect } from 'react'
import { Modal, Platform } from 'react-native'

import { useAuth } from '../context/AuthContext'
import {
  getUserPreferences,
  markOnboardingComplete,
  saveUserPreferences,
} from '../services/userPreferencesService'

import OnboardingFlow from './OnboardingFlow'

/**
 * Onboarding Wrapper Component
 * Shows onboarding flow for first-time users
 */
export default function OnboardingWrapper({ children }) {
  const { user } = useAuth()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!user?.id) {
        setIsChecking(false)
        return
      }

      try {
        const preferences = await getUserPreferences(user.id)

        // Show onboarding if user hasn't completed it
        if (!preferences?.onboarding_completed) {
          setShowOnboarding(true)
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error)
        // Don't show onboarding on error - let user proceed
      } finally {
        setIsChecking(false)
      }
    }

    checkOnboardingStatus()
  }, [user])

  const handleOnboardingComplete = async preferences => {
    try {
      if (user?.id) {
        await markOnboardingComplete(user.id, preferences.onboarding_data)
        await saveUserPreferences(user.id, preferences)
      }
      setShowOnboarding(false)
    } catch (error) {
      console.error('Error saving onboarding data:', error)
      // Still close onboarding even if save fails
      setShowOnboarding(false)
    }
  }

  const handleSkip = () => {
    setShowOnboarding(false)
    // Optionally mark as skipped
    if (user?.id) {
      markOnboardingComplete(user.id, { skipped: true }).catch(console.error)
    }
  }

  if (isChecking) {
    return children // Show app while checking
  }

  return (
    <>
      {children}

      <Modal
        visible={showOnboarding}
        animationType="slide"
        presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
        onRequestClose={handleSkip}
      >
        <OnboardingFlow onComplete={handleOnboardingComplete} onSkip={handleSkip} />
      </Modal>
    </>
  )
}

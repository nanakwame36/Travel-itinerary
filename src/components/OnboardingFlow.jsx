import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  Animated,
} from 'react-native'

import { colors, spacing, borderRadius, shadows } from '../utils/typography'

const { width } = Dimensions.get('window')
const isMobile = width < 768

/**
 * Onboarding Flow Component
 * Quick 3-question visual quiz to understand user preferences
 */

const QUESTION_1_OPTIONS = [
  {
    id: 'relaxing',
    label: 'Relaxing Beach',
    icon: 'sunny-outline',
    description: 'Unwind and recharge',
    interests: ['relaxation', 'nature'],
    gradient: ['#FFD166', '#FFA07A'],
  },
  {
    id: 'city',
    label: 'City Exploration',
    icon: 'business-outline',
    description: 'Discover urban culture',
    interests: ['culture', 'food', 'shopping'],
    gradient: ['#667EEA', '#764BA2'],
  },
  {
    id: 'adventure',
    label: 'Mountain Adventure',
    icon: 'trail-sign-outline',
    description: 'Thrilling experiences',
    interests: ['adventure', 'nature'],
    gradient: ['#11998E', '#38EF7D'],
  },
  {
    id: 'cultural',
    label: 'Cultural Immersion',
    icon: 'library-outline',
    description: 'History and traditions',
    interests: ['culture', 'food'],
    gradient: ['#D4B5A0', '#E8D5C4'],
  },
]

const QUESTION_2_OPTIONS = [
  {
    id: 'food',
    label: 'Food Tours',
    icon: 'restaurant-outline',
    interests: ['food'],
  },
  {
    id: 'museums',
    label: 'Museums & Art',
    icon: 'library-outline',
    interests: ['culture'],
  },
  {
    id: 'hiking',
    label: 'Hiking & Nature',
    icon: 'trail-sign-outline',
    interests: ['nature', 'adventure'],
  },
  {
    id: 'nightlife',
    label: 'Nightlife',
    icon: 'wine-outline',
    interests: ['nightlife'],
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: 'bag-outline',
    interests: ['shopping'],
  },
  {
    id: 'beach',
    label: 'Beach Activities',
    icon: 'sunny-outline',
    interests: ['relaxation', 'nature'],
  },
]

const QUESTION_3_OPTIONS = [
  {
    id: 'solo',
    label: 'Solo Explorer',
    icon: 'person-outline',
    description: 'Just me',
  },
  {
    id: 'couple',
    label: "Couple's Retreat",
    icon: 'heart-outline',
    description: 'Romantic getaway',
  },
  {
    id: 'family',
    label: 'Family Fun',
    icon: 'people-outline',
    description: 'With kids',
  },
  {
    id: 'group',
    label: 'Group Adventure',
    icon: 'people-circle-outline',
    description: 'Friends trip',
  },
]

export default function OnboardingFlow({ onComplete, onSkip }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [selectedVibe, setSelectedVibe] = useState(null)
  const [selectedActivities, setSelectedActivities] = useState([])
  const [selectedTravelStyle, setSelectedTravelStyle] = useState(null)
  const [fadeAnim] = useState(new Animated.Value(1))

  const handleVibeSelect = vibe => {
    setSelectedVibe(vibe)
    // Auto-advance after selection
    setTimeout(() => {
      setCurrentStep(1)
    }, 300)
  }

  const handleActivityToggle = activity => {
    setSelectedActivities(prev => {
      if (prev.includes(activity.id)) {
        return prev.filter(id => id !== activity.id)
      }
      return [...prev, activity.id]
    })
  }

  const handleTravelStyleSelect = style => {
    setSelectedTravelStyle(style)
  }

  const handleComplete = () => {
    // Collect all interests from selections
    const allInterests = new Set()

    if (selectedVibe?.interests) {
      selectedVibe.interests.forEach(interest => allInterests.add(interest))
    }

    selectedActivities.forEach(activityId => {
      const activity = QUESTION_2_OPTIONS.find(a => a.id === activityId)
      if (activity?.interests) {
        activity.interests.forEach(interest => allInterests.add(interest))
      }
    })

    const preferences = {
      interests: Array.from(allInterests),
      travel_style: selectedTravelStyle?.id,
      onboarding_data: {
        selectedVibe: selectedVibe?.id,
        selectedActivities,
        selectedTravelStyle: selectedTravelStyle?.id,
      },
    }

    onComplete(preferences)
  }

  const canProceed = () => {
    if (currentStep === 0) return selectedVibe !== null
    if (currentStep === 1) return selectedActivities.length > 0
    if (currentStep === 2) return selectedTravelStyle !== null
    return false
  }

  const renderQuestion1 = () => (
    <View style={styles.questionContainer}>
      <Text style={styles.questionTitle}>What&apos;s your ideal vacation vibe?</Text>
      <Text style={styles.questionSubtitle}>Choose the one that excites you most</Text>

      <View style={styles.optionsGrid}>
        {QUESTION_1_OPTIONS.map(option => {
          const isSelected = selectedVibe?.id === option.id
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.vibeCard, isSelected && styles.vibeCardSelected]}
              onPress={() => handleVibeSelect(option)}
              activeOpacity={0.8}
            >
              {isSelected && (
                <LinearGradient
                  colors={option.gradient}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <View style={styles.vibeCardContent}>
                <Ionicons
                  name={option.icon}
                  size={40}
                  color={isSelected ? '#FFFFFF' : colors.primary}
                />
                <Text style={[styles.vibeLabel, isSelected && styles.vibeLabelSelected]}>
                  {option.label}
                </Text>
                <Text
                  style={[
                    styles.vibeDescription,
                    isSelected && styles.vibeDescriptionSelected,
                  ]}
                >
                  {option.description}
                </Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )

  const renderQuestion2 = () => (
    <View style={styles.questionContainer}>
      <Text style={styles.questionTitle}>What activities excite you?</Text>
      <Text style={styles.questionSubtitle}>Select all that interest you</Text>

      <View style={styles.activitiesGrid}>
        {QUESTION_2_OPTIONS.map(activity => {
          const isSelected = selectedActivities.includes(activity.id)
          return (
            <TouchableOpacity
              key={activity.id}
              style={[styles.activityCard, isSelected && styles.activityCardSelected]}
              onPress={() => handleActivityToggle(activity)}
              activeOpacity={0.8}
            >
              {isSelected && (
                <LinearGradient
                  colors={[colors.primary, colors.primaryLight]}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <Ionicons
                name={activity.icon}
                size={28}
                color={isSelected ? '#FFFFFF' : colors.primary}
              />
              <Text
                style={[styles.activityLabel, isSelected && styles.activityLabelSelected]}
              >
                {activity.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )

  const renderQuestion3 = () => (
    <View style={styles.questionContainer}>
      <Text style={styles.questionTitle}>How do you usually travel?</Text>
      <Text style={styles.questionSubtitle}>This helps us personalize your trips</Text>

      <View style={styles.travelStyleGrid}>
        {QUESTION_3_OPTIONS.map(style => {
          const isSelected = selectedTravelStyle?.id === style.id
          return (
            <TouchableOpacity
              key={style.id}
              style={[styles.styleCard, isSelected && styles.styleCardSelected]}
              onPress={() => handleTravelStyleSelect(style)}
              activeOpacity={0.8}
            >
              {isSelected && (
                <LinearGradient
                  colors={[colors.primary, colors.primaryLight]}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <View style={styles.styleCardContent}>
                <Ionicons
                  name={style.icon}
                  size={36}
                  color={isSelected ? '#FFFFFF' : colors.primary}
                />
                <Text
                  style={[styles.styleLabel, isSelected && styles.styleLabelSelected]}
                >
                  {style.label}
                </Text>
                <Text
                  style={[
                    styles.styleDescription,
                    isSelected && styles.styleDescriptionSelected,
                  ]}
                >
                  {style.description}
                </Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )

  return (
    <View style={styles.container}>
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${((currentStep + 1) / 3) * 100}%` }]}
          />
        </View>
        <Text style={styles.progressText}>{currentStep + 1} of 3</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 0 && renderQuestion1()}
        {currentStep === 1 && renderQuestion2()}
        {currentStep === 2 && renderQuestion3()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        {currentStep > 0 && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setCurrentStep(currentStep - 1)}
          >
            <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        <View style={styles.spacer} />

        {onSkip && (
          <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
        )}

        {currentStep < 2 ? (
          <TouchableOpacity
            style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
            onPress={() => setCurrentStep(currentStep + 1)}
            disabled={!canProceed()}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[
              styles.completeButton,
              !canProceed() && styles.completeButtonDisabled,
            ]}
            onPress={handleComplete}
            disabled={!canProceed()}
          >
            <LinearGradient
              colors={
                canProceed() ? [colors.primary, colors.primaryLight] : ['#666', '#666']
              }
              style={styles.completeButtonGradient}
            >
              <Text style={styles.completeButtonText}>Get Started</Text>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  questionContainer: {
    flex: 1,
  },
  questionTitle: {
    fontSize: Platform.OS === 'web' ? 32 : 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: spacing.sm,
    textAlign: 'center',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  questionSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
  },
  vibeCard: {
    width: isMobile ? '100%' : '45%',
    aspectRatio: 1.2,
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    ...shadows.md,
  },
  vibeCardSelected: {
    borderColor: colors.primary,
    ...shadows.lg,
  },
  vibeCardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  vibeLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  vibeLabelSelected: {
    color: '#FFFFFF',
  },
  vibeDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  vibeDescriptionSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  activitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
  },
  activityCard: {
    width: isMobile ? '47%' : '30%',
    aspectRatio: 1.1,
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.xs,
    ...shadows.sm,
  },
  activityCardSelected: {
    borderColor: colors.primary,
    ...shadows.md,
  },
  activityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  activityLabelSelected: {
    color: '#FFFFFF',
  },
  travelStyleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'center',
  },
  styleCard: {
    width: isMobile ? '47%' : '45%',
    aspectRatio: 1.3,
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    ...shadows.md,
  },
  styleCardSelected: {
    borderColor: colors.primary,
    ...shadows.lg,
  },
  styleCardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.xs,
  },
  styleLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  styleLabelSelected: {
    color: '#FFFFFF',
  },
  styleDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  styleDescriptionSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: spacing.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  backButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  spacer: {
    flex: 1,
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  skipButtonText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    ...shadows.sm,
  },
  nextButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.5,
  },
  nextButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  completeButton: {
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    ...shadows.md,
  },
  completeButtonDisabled: {
    opacity: 0.5,
  },
  completeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  completeButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '700',
  },
})

import { supabase } from './supabaseClient'

/**
 * User Preferences Service
 * Handles saving and retrieving user travel preferences
 */

/**
 * Get user preferences
 */
export const getUserPreferences = async userId => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = no rows returned
      console.error('Error fetching user preferences:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Error in getUserPreferences:', error)
    return null
  }
}

/**
 * Save or update user preferences
 */
export const saveUserPreferences = async (userId, preferences) => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(
        {
          user_id: userId,
          ...preferences,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error saving user preferences:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in saveUserPreferences:', error)
    throw error
  }
}

/**
 * Update user interests
 */
export const updateUserInterests = async (userId, interests) => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(
        {
          user_id: userId,
          interests: interests,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error updating user interests:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in updateUserInterests:', error)
    throw error
  }
}

/**
 * Mark onboarding as completed
 */
export const markOnboardingComplete = async (userId, onboardingData = {}) => {
  try {
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(
        {
          user_id: userId,
          onboarding_completed: true,
          onboarding_data: onboardingData,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error marking onboarding complete:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in markOnboardingComplete:', error)
    throw error
  }
}

/**
 * Add saved activity (for learning preferences)
 */
export const addSavedActivity = async (userId, activityId, activityData) => {
  try {
    // Get current preferences
    const current = await getUserPreferences(userId)
    const savedActivities = current?.saved_activities || []

    // Add new activity if not already saved
    if (!savedActivities.find(a => a.id === activityId)) {
      savedActivities.push({
        id: activityId,
        ...activityData,
        saved_at: new Date().toISOString(),
      })
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .upsert(
        {
          user_id: userId,
          saved_activities: savedActivities,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        }
      )
      .select()
      .single()

    if (error) {
      console.error('Error adding saved activity:', error)
      throw error
    }

    return data
  } catch (error) {
    console.error('Error in addSavedActivity:', error)
    throw error
  }
}

/**
 * Get smart defaults based on trip type and destination
 */
export const getSmartInterests = (
  tripType,
  destination = null,
  userPreferences = null
) => {
  // If user has saved preferences, use those
  if (userPreferences?.interests && userPreferences.interests.length > 0) {
    return userPreferences.interests
  }

  // Default interests based on trip type
  const tripTypeDefaults = {
    leisure: ['culture', 'food', 'relaxation'],
    business: ['culture', 'food'],
    adventure: ['adventure', 'nature'],
    romantic: ['food', 'relaxation', 'culture'],
  }

  // Destination-specific popular interests
  const destinationInterests = {
    paris: ['culture', 'food', 'shopping'],
    tokyo: ['food', 'culture', 'adventure'],
    bali: ['nature', 'relaxation', 'adventure'],
    'new york': ['culture', 'food', 'nightlife', 'shopping'],
    dubai: ['shopping', 'adventure', 'food'],
    london: ['culture', 'food', 'shopping'],
  }

  let interests = tripTypeDefaults[tripType] || tripTypeDefaults.leisure

  // Add destination-specific interests if available
  if (destination) {
    const destKey = destination.toLowerCase().replace(/\s+/g, ' ')
    const destInterests = destinationInterests[destKey]
    if (destInterests) {
      interests = [...new Set([...interests, ...destInterests])]
    }
  }

  return interests.slice(0, 5) // Return top 5
}

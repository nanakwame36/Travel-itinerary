# Recommended Hybrid Approach - Implementation Guide

## Overview

This implementation provides a smart, user-friendly interest selection system that combines:

- **Quick onboarding** for first-time users
- **Smart defaults** based on trip type and destination
- **Contextual suggestions** that adapt to user behavior
- **Continuous learning** from saved activities

## Database Setup

### 1. Run the User Preferences Schema

Execute the SQL file in your Supabase SQL Editor:

```sql
-- File: backend/db/user_preferences_schema.sql
```

This creates:

- `user_preferences` table with RLS policies
- Indexes for performance
- Auto-update trigger for `updated_at`

## Components Created

### 1. OnboardingFlow (`src/components/OnboardingFlow.jsx`)

- **3-question visual quiz**:
  1. Vacation vibe (relaxing, city, adventure, cultural)
  2. Activity interests (food, museums, hiking, etc.)
  3. Travel style (solo, couple, family, group)
- **Auto-saves preferences** on completion
- **Skip option** available

### 2. EnhancedInterestSelector (`src/components/EnhancedInterestSelector.jsx`)

- **Visual cards with images** for each interest
- **Contextual suggestions** based on:
  - Trip type (leisure, business, adventure, romantic)
  - Destination (Paris → culture/food/shopping)
  - User's saved preferences
- **"Popular in [Destination]" banner** when applicable
- **Auto-selects smart defaults** if user hasn't selected any

### 3. OnboardingWrapper (`src/components/OnboardingWrapper.jsx`)

- **Checks onboarding status** on app load
- **Shows onboarding modal** for first-time users
- **Integrates with AuthContext** to detect new users

### 4. User Preferences Service (`src/services/userPreferencesService.js`)

- `getUserPreferences(userId)` - Fetch user preferences
- `saveUserPreferences(userId, preferences)` - Save/update preferences
- `updateUserInterests(userId, interests)` - Update interests only
- `markOnboardingComplete(userId, data)` - Mark onboarding done
- `addSavedActivity(userId, activityId, data)` - Learn from behavior
- `getSmartInterests(tripType, destination, userPrefs)` - Get smart defaults

## Integration Points

### 1. App.js

```javascript
import OnboardingWrapper from './src/components/OnboardingWrapper'

// Wrap RootNavigator
;<OnboardingWrapper>
  <RootNavigator />
</OnboardingWrapper>
```

### 2. CreateTripScreen.js

- **Trip Type Selector**: Added visual selector for leisure/business/adventure/romantic
- **Enhanced Interest Selector**: Replaces basic InterestSelector
- **Auto-loads preferences**: Fetches user preferences on mount
- **Auto-saves**: Updates preferences as user selects interests

### 3. PremiumSearchModule.jsx

- Already passes `tripType` to CreateTripScreen
- Can be enhanced to use preferences for destination suggestions

## Features

### Phase 1: Quick Wins ✅

- ✅ Enhanced InterestSelector with images
- ✅ "Popular in [Destination]" contextual suggestions
- ✅ Pre-fill interests based on trip type
- ✅ Visual trip type selector

### Phase 2: Onboarding ✅

- ✅ 3-question visual quiz
- ✅ Auto-save preferences
- ✅ Skip option
- ✅ Modal presentation

### Phase 3: Smart Defaults ✅

- ✅ Load user preferences on CreateTripScreen
- ✅ Auto-select interests if user has saved preferences
- ✅ Fallback to trip type + destination defaults
- ✅ Contextual suggestions based on destination

### Phase 4: Continuous Learning (Pending)

- Track saved activities
- Update preference strength over time
- Suggest interests based on past trips

## Usage Flow

### First-Time User:

1. User logs in
2. Onboarding modal appears
3. User completes 3-question quiz (or skips)
4. Preferences saved to database
5. User navigates to Create Trip
6. Interests pre-filled from onboarding

### Returning User:

1. User logs in
2. Onboarding skipped (already completed)
3. User navigates to Create Trip
4. Interests loaded from saved preferences
5. Contextual suggestions shown based on destination

### During Trip Creation:

1. User selects destination (e.g., "Paris")
2. Banner appears: "Popular in Paris: Culture, Food, Shopping"
3. Smart interests auto-selected
4. User can modify selections
5. Preferences saved as user selects

## Customization

### Add More Destinations

Edit `DESTINATION_INTERESTS` in `EnhancedInterestSelector.jsx`:

```javascript
const DESTINATION_INTERESTS = {
  'your-destination': ['interest1', 'interest2'],
  // ...
}
```

### Modify Onboarding Questions

Edit `QUESTION_1_OPTIONS`, `QUESTION_2_OPTIONS`, `QUESTION_3_OPTIONS` in `OnboardingFlow.jsx`

### Adjust Smart Defaults

Modify `getSmartInterests()` in `userPreferencesService.js`

## Testing Checklist

- [ ] First-time user sees onboarding
- [ ] Onboarding saves preferences correctly
- [ ] Returning user doesn't see onboarding
- [ ] Interests pre-fill from saved preferences
- [ ] Contextual suggestions appear for known destinations
- [ ] Trip type selector works
- [ ] Enhanced selector shows images
- [ ] Preferences save as user selects
- [ ] Skip onboarding works

## Next Steps

1. **Add activity tracking**: When user saves activities, update preferences
2. **Preference strength**: Track how strongly user prefers each interest
3. **Past trip analysis**: Extract interests from completed trips
4. **A/B testing**: Test different onboarding flows
5. **Analytics**: Track onboarding completion rate

-- Copy this ENTIRE file to Supabase SQL Editor and click Run
-- This creates the user_preferences table for the interest selection system

-- User Preferences Table
-- Stores user travel preferences and interests for personalized recommendations

CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  
  -- Travel interests (array of interest IDs)
  interests TEXT[] DEFAULT '{}',
  
  -- Preferred trip types
  preferred_trip_types TEXT[] DEFAULT '{}', -- leisure, business, adventure, romantic
  
  -- Travel style preferences
  travel_style TEXT, -- solo, couple, family, group
  budget_preference TEXT, -- low, medium, high
  pace_preference TEXT, -- slow, moderate, fast
  
  -- Activity preferences (learned from behavior)
  saved_activities JSONB DEFAULT '[]', -- Array of activity IDs user has saved
  liked_activities JSONB DEFAULT '[]', -- Array of activity IDs user has liked
  
  -- Onboarding completion
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_data JSONB, -- Store onboarding quiz results
  
  -- Learning data
  past_trip_interests JSONB DEFAULT '[]', -- Interests extracted from past trips
  preference_strength JSONB DEFAULT '{}', -- How strongly user prefers each interest (0-1)
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_interests ON public.user_preferences USING GIN(interests);

-- Row Level Security (RLS) Policies
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own preferences"
  ON public.user_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_user_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_user_preferences_updated_at();


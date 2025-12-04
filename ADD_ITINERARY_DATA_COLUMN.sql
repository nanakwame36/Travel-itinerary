-- Add itinerary_data column to trips table
-- Copy this to Supabase SQL Editor and run it

ALTER TABLE public.trips 
ADD COLUMN IF NOT EXISTS itinerary_data JSONB;

-- Add comment for documentation
COMMENT ON COLUMN public.trips.itinerary_data IS 'Stores full AI-generated itinerary data as JSON';


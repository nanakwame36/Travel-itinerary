-- Migration: Add itinerary_data column to trips table
-- Run this in your Supabase SQL Editor

-- Add itinerary_data column to store full AI-generated itinerary JSON
ALTER TABLE public.trips 
ADD COLUMN IF NOT EXISTS itinerary_data JSONB;

-- Add comment for documentation
COMMENT ON COLUMN public.trips.itinerary_data IS 'Stores full AI-generated itinerary data as JSON';


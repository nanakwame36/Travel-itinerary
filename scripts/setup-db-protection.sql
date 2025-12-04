-- ============================================
-- DATABASE PROTECTION SCRIPT
-- Run this in Supabase SQL Editor
-- ============================================

-- Prevent invalid JSON in itinerary_data
DO $$
BEGIN
  -- Check if constraint already exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'itinerary_valid_json'
  ) THEN
    ALTER TABLE trips
    ADD CONSTRAINT itinerary_valid_json 
    CHECK (
      itinerary_data IS NULL 
      OR jsonb_typeof(itinerary_data) = 'object'
    );
  END IF;
END $$;

-- Ensure itinerary_data has a default empty object (if column exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'trips' AND column_name = 'itinerary_data'
  ) THEN
    -- Update any null values to empty object
    UPDATE trips 
    SET itinerary_data = '{}'::jsonb 
    WHERE itinerary_data IS NULL;
    
    -- Set default for future inserts
    ALTER TABLE trips 
    ALTER COLUMN itinerary_data 
    SET DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Smoke test function to validate itinerary JSON
CREATE OR REPLACE FUNCTION test_itinerary_json()
RETURNS text AS $$
DECLARE
  bad_count int;
BEGIN
  SELECT COUNT(*) INTO bad_count
  FROM trips
  WHERE itinerary_data IS NOT NULL
    AND jsonb_typeof(itinerary_data) <> 'object';

  IF bad_count > 0 THEN
    RETURN 'INVALID: ' || bad_count || ' trips have invalid itinerary_data';
  ELSE
    RETURN 'OK: All itinerary_data is valid JSON';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to validate adaptive_signals JSON
CREATE OR REPLACE FUNCTION test_signals_json()
RETURNS text AS $$
DECLARE
  bad_count int;
BEGIN
  SELECT COUNT(*) INTO bad_count
  FROM adaptive_signals
  WHERE suggested_changes IS NOT NULL
    AND jsonb_typeof(suggested_changes) <> 'object';

  IF bad_count > 0 THEN
    RETURN 'INVALID: ' || bad_count || ' signals have invalid suggested_changes';
  ELSE
    RETURN 'OK: All suggested_changes are valid JSON';
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Add helpful comment
COMMENT ON FUNCTION test_itinerary_json() IS 'Validates that all itinerary_data is valid JSON object';
COMMENT ON FUNCTION test_signals_json() IS 'Validates that all suggested_changes are valid JSON object';


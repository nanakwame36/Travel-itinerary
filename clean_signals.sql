-- Clean applied signals for testing
-- Replace the trip_id below with your actual trip ID

DELETE FROM adaptive_signals WHERE trip_id = 'd6838b17-9f50-4881-b0d6-9932b0f995af';

-- Or to delete ALL signals (use with caution):
-- DELETE FROM adaptive_signals;

-- Or to delete only applied signals for a specific trip:
-- DELETE FROM adaptive_signals WHERE trip_id = 'd6838b17-9f50-4881-b0d6-9932b0f995af' AND status = 'applied';


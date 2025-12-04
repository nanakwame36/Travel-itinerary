-- Migration: Create adaptive_signals table
-- Run this in Supabase SQL Editor

-- Create adaptive_signals table
CREATE TABLE IF NOT EXISTS public.adaptive_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT,
  suggested_changes JSONB,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_adaptive_signals_trip_id ON public.adaptive_signals(trip_id);
CREATE INDEX IF NOT EXISTS idx_adaptive_signals_status ON public.adaptive_signals(status);
CREATE INDEX IF NOT EXISTS idx_adaptive_signals_type ON public.adaptive_signals(type);
CREATE INDEX IF NOT EXISTS idx_adaptive_signals_created_at ON public.adaptive_signals(created_at);

-- Enable Row Level Security
ALTER TABLE public.adaptive_signals ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view signals for their trips"
  ON public.adaptive_signals FOR SELECT
  USING (
    trip_id IN (
      SELECT id FROM public.trips WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own signals"
  ON public.adaptive_signals FOR INSERT
  WITH CHECK (
    trip_id IN (
      SELECT id FROM public.trips WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their signals"
  ON public.adaptive_signals FOR UPDATE
  USING (
    trip_id IN (
      SELECT id FROM public.trips WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their signals"
  ON public.adaptive_signals FOR DELETE
  USING (
    trip_id IN (
      SELECT id FROM public.trips WHERE user_id = auth.uid()
    )
  );

-- Add comment for documentation
COMMENT ON TABLE public.adaptive_signals IS 'Stores adaptive intelligence signals for trip optimization';
COMMENT ON COLUMN public.adaptive_signals.type IS 'Signal type: weather, closure, flight_delay, pacing, gps, food, group, optimize';
COMMENT ON COLUMN public.adaptive_signals.status IS 'Signal status: pending, applied, dismissed';


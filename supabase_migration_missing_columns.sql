-- =========================================================================
-- MIGRATION: Add missing BGV columns to an existing Supabase database
-- Run this once in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Safe to re-run (idempotent).
-- =========================================================================

ALTER TABLE public.bgv_requests ADD COLUMN IF NOT EXISTS last_drawn_salary TEXT;
ALTER TABLE public.bgv_requests ADD COLUMN IF NOT EXISTS custom_reason_for_leaving TEXT;
ALTER TABLE public.bgv_requests ADD COLUMN IF NOT EXISTS employee_phone TEXT;
ALTER TABLE public.bgv_requests ADD COLUMN IF NOT EXISTS remarks TEXT;
ALTER TABLE public.bgv_requests ADD COLUMN IF NOT EXISTS posh_section JSONB;

-- Enable Realtime for instant live dashboard updates
ALTER TABLE public.bgv_requests REPLICA IDENTITY FULL;
DO $$
BEGIN
  EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.bgv_requests';
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;

/*
  # Add Email and Goal Fields to Clients Table

  ## Overview
  This migration adds email and goal columns to the clients table to store additional client information.

  ## Changes

  1. **New Columns**
    - `email` (text, nullable) - Client's email address for communication
    - `goal` (text, nullable) - Client's fitness or training goal

  2. **Security**
    - No RLS changes needed as existing policies cover these new columns
*/

-- Add email column to clients table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'email'
  ) THEN
    ALTER TABLE clients ADD COLUMN email text;
  END IF;
END $$;

-- Add goal column to clients table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'goal'
  ) THEN
    ALTER TABLE clients ADD COLUMN goal text;
  END IF;
END $$;
/*
  # Add Language Preference to Personal Trainers

  ## Overview
  This migration adds language preference support to the personal_trainers table,
  allowing trainers to choose between English and Dutch for the application interface.

  ## Changes

  1. **Modify personal_trainers table**
    - Add `preferred_language` column with default 'en' (English)
    - Add check constraint to only allow 'en' or 'nl' values
    - Create index for better query performance

  ## Notes
  - Default language is English ('en')
  - Supported languages: 'en' (English), 'nl' (Dutch)
  - Existing trainers will automatically get 'en' as their language preference
*/

-- Add preferred_language column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'personal_trainers' AND column_name = 'preferred_language'
  ) THEN
    ALTER TABLE personal_trainers 
    ADD COLUMN preferred_language text DEFAULT 'en' NOT NULL
    CHECK (preferred_language IN ('en', 'nl'));
  END IF;
END $$;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_personal_trainers_language 
ON personal_trainers(preferred_language);
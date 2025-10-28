/*
  # Update Feedback Table to Support Unauthenticated Users

  ## Overview
  This migration updates the feedback table to allow unauthenticated users to submit feedback.

  ## Changes

  1. **Modify feedback table**
    - Make `trainer_id` nullable to allow unauthenticated feedback
    - Add `anonymous_name` column for unauthenticated users
    
  2. **Security**
    - Update RLS policy to allow anonymous INSERT
    - Keep existing policies for authenticated users
*/

-- Make trainer_id nullable
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'feedback' AND column_name = 'trainer_id'
  ) THEN
    ALTER TABLE feedback ALTER COLUMN trainer_id DROP NOT NULL;
  END IF;
END $$;

-- Add anonymous_name column for unauthenticated users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'feedback' AND column_name = 'anonymous_name'
  ) THEN
    ALTER TABLE feedback ADD COLUMN anonymous_name text;
  END IF;
END $$;

-- Drop existing insert policy if it exists
DROP POLICY IF EXISTS "Trainers can insert own feedback" ON feedback;

-- Create new policy for authenticated trainers to insert their own feedback
CREATE POLICY "Trainers can insert own feedback"
  ON feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (
    trainer_id IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM personal_trainers
      WHERE personal_trainers.trainer_id = feedback.trainer_id
      AND personal_trainers.trainer_id = auth.uid()
    )
  );

-- Create policy for anonymous users to insert feedback
CREATE POLICY "Anonymous users can insert feedback"
  ON feedback
  FOR INSERT
  TO anon
  WITH CHECK (
    trainer_id IS NULL AND
    anonymous_name IS NOT NULL
  );
/*
  # Create Feedback Table

  ## Overview
  This migration creates a feedback table to store trainer feedback submissions.

  ## Changes

  1. **New Table: feedback**
    - `feedback_id` (uuid, primary key) - Unique identifier for each feedback entry
    - `trainer_id` (uuid, foreign key) - Reference to the trainer who submitted feedback
    - `feedback_text` (text) - The feedback content submitted by the trainer
    - `created_at` (timestamptz) - Timestamp when feedback was submitted
    - `rating` (integer, optional) - Optional rating value (1-5 stars)

  2. **Security**
    - Enable RLS on feedback table
    - Add policy for authenticated users to insert their own feedback
    - Add policy for authenticated users to view their own feedback
*/

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  feedback_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id uuid NOT NULL REFERENCES personal_trainers(trainer_id) ON DELETE CASCADE,
  feedback_text text NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can insert their own feedback
CREATE POLICY "Trainers can insert own feedback"
  ON feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM personal_trainers
      WHERE personal_trainers.trainer_id = feedback.trainer_id
      AND personal_trainers.trainer_id IN (
        SELECT trainer_id FROM personal_trainers WHERE trainer_id = ANY(
          SELECT trainer_id FROM personal_trainers pt
          JOIN auth.users u ON u.id::text = pt.trainer_id::text
          WHERE u.id = auth.uid()
        )
      )
    )
  );

-- Policy: Authenticated users can view their own feedback
CREATE POLICY "Trainers can view own feedback"
  ON feedback
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM personal_trainers
      WHERE personal_trainers.trainer_id = feedback.trainer_id
      AND personal_trainers.trainer_id IN (
        SELECT trainer_id FROM personal_trainers pt
        JOIN auth.users u ON u.id::text = pt.trainer_id::text
        WHERE u.id = auth.uid()
      )
    )
  );

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_feedback_trainer_id ON feedback(trainer_id);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);
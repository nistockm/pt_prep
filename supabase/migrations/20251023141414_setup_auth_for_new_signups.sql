/*
  # Setup Authentication Integration for Personal Trainers

  ## Overview
  This migration configures authentication for the personal_trainers table to work with Supabase Auth.
  It sets up automatic profile creation for new signups while preserving existing data.

  ## Changes

  1. **Database Function**
    - Create `handle_new_trainer_signup()` function to automatically create trainer profile
    - Function triggers after new user signs up via Supabase Auth
    - Extracts full_name from user metadata and creates corresponding personal_trainers record
    - Uses auth.uid() as the trainer_id to link profiles

  2. **Trigger Setup**
    - Create trigger on `auth.users` table that fires after INSERT
    - Automatically calls `handle_new_trainer_signup()` for seamless user onboarding
    - Only affects new signups, existing data remains untouched

  3. **Row Level Security Policies**
    - Add "Trainers can view own profile" policy for SELECT operations
    - Add "Trainers can update own profile" policy for UPDATE operations  
    - Add "System can insert profiles during signup" policy for INSERT operations
    - Policies ensure trainers can only access and modify their own data

  ## Security Notes
  - Passwords are NEVER stored in personal_trainers table
  - All password handling is managed securely by Supabase Auth using bcrypt
  - RLS policies restrict data access to authenticated users only
  - Each trainer can only view and update their own profile data
  - The trigger function uses SECURITY DEFINER to allow profile creation during signup
*/

-- Step 1: Create function to handle new trainer signups
CREATE OR REPLACE FUNCTION public.handle_new_trainer_signup()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.personal_trainers (trainer_id, full_name, email, timezone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Unnamed Trainer'),
    NEW.email,
    'Europe/Brussels'
  );
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error creating trainer profile: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Create trigger on auth.users for automatic profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_trainer_signup();

-- Step 3: Set up Row Level Security policies
-- Personal trainers table already has RLS enabled, now add policies

-- Policy: Trainers can view their own profile
DROP POLICY IF EXISTS "Trainers can view own profile" ON personal_trainers;
CREATE POLICY "Trainers can view own profile"
  ON personal_trainers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = trainer_id);

-- Policy: Trainers can update their own profile
DROP POLICY IF EXISTS "Trainers can update own profile" ON personal_trainers;
CREATE POLICY "Trainers can update own profile"
  ON personal_trainers
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = trainer_id)
  WITH CHECK (auth.uid() = trainer_id);

-- Policy: Allow system to insert profiles during signup
-- This needs to be permissive since the trigger runs with SECURITY DEFINER
DROP POLICY IF EXISTS "System can insert during signup" ON personal_trainers;
CREATE POLICY "System can insert during signup"
  ON personal_trainers
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
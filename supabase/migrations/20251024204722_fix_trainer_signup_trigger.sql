/*
  # Fix Trainer Signup Trigger

  ## Overview
  Recreates the trigger function and trigger to ensure new user signups automatically create trainer profiles.

  ## Changes
  1. Drop and recreate the trigger function with proper error handling
  2. Drop and recreate the trigger on auth.users
  3. Ensure the function has proper permissions
*/

-- Drop existing trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate the function with better error handling
CREATE OR REPLACE FUNCTION public.handle_new_trainer_signup()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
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
  WHEN unique_violation THEN
    RAISE LOG 'Trainer profile already exists for user %', NEW.id;
    RETURN NEW;
  WHEN OTHERS THEN
    RAISE LOG 'Error creating trainer profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_trainer_signup();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
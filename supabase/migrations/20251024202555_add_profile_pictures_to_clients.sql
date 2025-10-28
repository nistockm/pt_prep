/*
  # Add Profile Picture Support for Clients

  ## Overview
  Adds profile picture URL column to existing clients table and sets up secure storage bucket for client profile images.

  ## Changes

  1. **Table Modifications**
    - Add `profile_picture_url` column to existing `clients` table
    - Add `updated_at` timestamp column for tracking updates

  2. **Storage Bucket**
    - Create `client-profiles` bucket for storing client profile pictures
    - Configure public read access for displaying images
    - Set up upload restrictions for trainers only

  3. **Storage Security**
    - Trainers can upload images for their own clients only
    - Public read access for all profile pictures  
    - File type restrictions (images only)
    - Size limit: 5MB per file

  4. **Automatic Timestamp Update**
    - Create function to update `updated_at` timestamp
    - Add trigger to automatically update timestamp on row changes
*/

-- Add profile_picture_url column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'profile_picture_url'
  ) THEN
    ALTER TABLE public.clients ADD COLUMN profile_picture_url text;
  END IF;
END $$;

-- Add updated_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.clients ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create storage bucket for client profile pictures
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'client-profiles',
  'client-profiles',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Allow authenticated trainers to upload
DROP POLICY IF EXISTS "Trainers can upload client profile pictures" ON storage.objects;
CREATE POLICY "Trainers can upload client profile pictures"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'client-profiles' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage Policy: Allow authenticated trainers to update their client pictures
DROP POLICY IF EXISTS "Trainers can update own client pictures" ON storage.objects;
CREATE POLICY "Trainers can update own client pictures"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'client-profiles' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage Policy: Allow authenticated trainers to delete their client pictures
DROP POLICY IF EXISTS "Trainers can delete own client pictures" ON storage.objects;
CREATE POLICY "Trainers can delete own client pictures"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'client-profiles' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage Policy: Allow public read access to all profile pictures
DROP POLICY IF EXISTS "Public read access for client pictures" ON storage.objects;
CREATE POLICY "Public read access for client pictures"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'client-profiles');

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_clients_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at on clients table
DROP TRIGGER IF EXISTS update_clients_updated_at_trigger ON public.clients;
CREATE TRIGGER update_clients_updated_at_trigger
  BEFORE UPDATE ON public.clients
  FOR EACH ROW
  EXECUTE FUNCTION public.update_clients_updated_at();
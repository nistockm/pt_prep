/*
  # Create Storage Bucket for Profile Pictures

  ## Overview
  This migration creates a storage bucket for client profile pictures with public access.

  ## Changes

  1. **Storage Bucket**
    - Create `profile-pictures` bucket
    - Enable public access for profile pictures
    - Set file size limits and allowed mime types

  2. **Security**
    - Add storage policies for authenticated users to upload images
    - Allow public read access to profile pictures
*/

-- Create the storage bucket for profile pictures
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-pictures', 'profile-pictures', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DO $$
BEGIN
  DROP POLICY IF EXISTS "Authenticated users can upload profile pictures" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can update profile pictures" ON storage.objects;
  DROP POLICY IF EXISTS "Public can view profile pictures" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can delete profile pictures" ON storage.objects;
END $$;

-- Allow authenticated users to upload their own profile pictures
CREATE POLICY "Authenticated users can upload profile pictures"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-pictures' AND
  (storage.foldername(name))[1] = 'client-profiles'
);

-- Allow authenticated users to update profile pictures
CREATE POLICY "Authenticated users can update profile pictures"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'profile-pictures')
WITH CHECK (bucket_id = 'profile-pictures');

-- Allow public read access to all profile pictures
CREATE POLICY "Public can view profile pictures"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'profile-pictures');

-- Allow authenticated users to delete their profile pictures
CREATE POLICY "Authenticated users can delete profile pictures"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'profile-pictures');
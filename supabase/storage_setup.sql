-- 1. Create the Storage Bucket
-- Run this in the Supabase SQL Editor to create the bucket manually if not already done via the UI.
INSERT INTO storage.buckets (id, name, public)
VALUES ('workplace-images', 'workplace-images', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Storage RLS Policies
-- Allow anyone to view images (needed for dashboards)
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'workplace-images' );

-- Allow authenticated users to upload their own workplace images
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'workplace-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own images
CREATE POLICY "Allow individual delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'workplace-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

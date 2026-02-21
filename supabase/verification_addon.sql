-- Add verification columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'none' CHECK (verification_status IN ('none', 'pending', 'verified', 'rejected')),
ADD COLUMN IF NOT EXISTS workplace_name TEXT,
ADD COLUMN IF NOT EXISTS workplace_phone TEXT,
ADD COLUMN IF NOT EXISTS workplace_address TEXT,
ADD COLUMN IF NOT EXISTS workplace_category TEXT,
ADD COLUMN IF NOT EXISTS workplace_location TEXT,
ADD COLUMN IF NOT EXISTS workplace_images TEXT[];

-- Update RLS for Verifiers
-- Allow verifiers to see all profiles (needed to list pending ones)
DROP POLICY IF EXISTS "Verifiers can view all profiles" ON public.profiles;
CREATE POLICY "Verifiers can view all profiles" 
ON public.profiles FOR SELECT 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'verifier'
);

-- Allow verifiers to update profiles (to approve/reject)
DROP POLICY IF EXISTS "Verifiers can update profiles" ON public.profiles;
CREATE POLICY "Verifiers can update profiles" 
ON public.profiles FOR UPDATE 
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'verifier'
);

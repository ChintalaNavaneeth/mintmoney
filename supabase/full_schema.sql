-- MINT MONEY - FULL DATABASE SCHEMA

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES

-- Profiles Table (Core User Data)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  role TEXT CHECK (role IN ('worker', 'provider', 'verifier', 'admin')),
  city TEXT,
  avatar_url TEXT,
  rating_worker NUMERIC DEFAULT 5.0,
  rating_provider NUMERIC DEFAULT 5.0,
  
  -- Verification Fields
  verification_status TEXT DEFAULT 'none' CHECK (verification_status IN ('none', 'pending', 'verified', 'rejected')),
  workplace_name TEXT,
  workplace_phone TEXT,
  workplace_address TEXT,
  workplace_category TEXT,
  workplace_location TEXT,
  workplace_images TEXT[],
  balance NUMERIC DEFAULT 0.0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Gigs Table (Job Postings)
CREATE TABLE IF NOT EXISTS public.gigs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  provider_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  required_workers INTEGER DEFAULT 1,
  budget NUMERIC NOT NULL,
  pay_type TEXT CHECK (pay_type IN ('hourly', 'daily')),
  city TEXT,
  start_time TIMESTAMP WITH TIME ZONE,
  end_time TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled', 'disputed')),
  upi_mandate_funded BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Applications Table (Worker 신청)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  gig_id UUID REFERENCES public.gigs(id) ON DELETE CASCADE NOT NULL,
  worker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(gig_id, worker_id)
);

-- Favorites Table (Saved Gigs)
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  gig_id UUID REFERENCES public.gigs(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, gig_id)
);

-- 3. ENABLE RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gigs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- 4. POLICIES

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Verifiers can update any profile" ON public.profiles FOR UPDATE USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'verifier'
);

-- Gigs
CREATE POLICY "Gigs are viewable by everyone" ON public.gigs FOR SELECT USING (true);
CREATE POLICY "Verified providers can insert gigs" ON public.gigs FOR INSERT WITH CHECK (
  auth.uid() = provider_id AND 
  (SELECT verification_status FROM public.profiles WHERE id = auth.uid()) = 'verified'
);
CREATE POLICY "Providers can update own gigs" ON public.gigs FOR UPDATE USING (auth.uid() = provider_id);

-- Applications
CREATE POLICY "Workers can see their own applications" ON public.applications FOR SELECT USING (auth.uid() = worker_id);
CREATE POLICY "Providers can see applications for their gigs" ON public.applications FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.gigs WHERE id = gig_id AND provider_id = auth.uid())
);
CREATE POLICY "Workers can apply to open gigs" ON public.applications FOR INSERT WITH CHECK (
  auth.uid() = worker_id AND
  (SELECT status FROM public.gigs WHERE id = gig_id) = 'open'
);
CREATE POLICY "Providers can update applications for their gigs" ON public.applications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.gigs WHERE id = gig_id AND provider_id = auth.uid())
);
CREATE POLICY "Workers can withdraw applications" ON public.applications FOR UPDATE USING (auth.uid() = worker_id);

-- Favorites
CREATE POLICY "Users can see own favorites" ON public.favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own favorites" ON public.favorites FOR ALL USING (auth.uid() = user_id);

-- 5. FUNCTIONS & TRIGGERS

-- Auto-create profile on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', 'User'), 
    COALESCE(new.raw_user_meta_data->>'role', 'worker')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

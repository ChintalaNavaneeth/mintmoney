
-- Mint Money Database Schema

-- 1. Roles Enum
CREATE TYPE user_role AS ENUM ('worker', 'provider', 'verifier', 'admin');
CREATE TYPE pay_type AS ENUM ('hourly', 'daily');
CREATE TYPE gig_status AS ENUM ('open', 'in_progress', 'completed', 'cancelled', 'disputed');
CREATE TYPE application_status AS ENUM ('pending', 'hired', 'rejected');
CREATE TYPE transaction_type AS ENUM ('credit', 'debit', 'upi_mandate_lock', 'upi_mandate_release', 'commission');

-- 2. Profiles Table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    role user_role DEFAULT 'worker',
    city TEXT,
    avatar_url TEXT,
    rating_worker NUMERIC(3,2) DEFAULT 0,
    rating_provider NUMERIC(3,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Cities Table (for location-based filtering)
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. Gigs Table
CREATE TABLE gigs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    provider_id UUID REFERENCES profiles(id) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    required_workers INTEGER DEFAULT 1,
    budget NUMERIC(12,2) NOT NULL,
    pay_type pay_type DEFAULT 'hourly',
    city TEXT NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status gig_status DEFAULT 'open',
    upi_mandate_funded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Applications Table
CREATE TABLE applications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    gig_id UUID REFERENCES gigs(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    status application_status DEFAULT 'pending',
    applied_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(gig_id, worker_id)
);

-- 6. Wallets Table
CREATE TABLE wallets (
    user_id UUID REFERENCES profiles(id) PRIMARY KEY,
    balance NUMERIC(12,2) DEFAULT 0,
    upi_mandate_balance NUMERIC(12,2) DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Transactions Table
CREATE TABLE transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    wallet_id UUID REFERENCES wallets(user_id),
    amount NUMERIC(12,2) NOT NULL,
    type transaction_type NOT NULL,
    reference_id UUID, -- Can be gig_id or application_id
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Verifications Table
CREATE TABLE verifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    gig_id UUID REFERENCES gigs(id),
    verifier_id UUID REFERENCES profiles(id),
    stage TEXT CHECK (stage IN ('pre-gig', 'in-progress', 'post-gig')),
    proof_url TEXT,
    notes TEXT,
    is_flagged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Disputes & Tickets
CREATE TABLE tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id),
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE disputes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    gig_id UUID REFERENCES gigs(id),
    raised_by UUID REFERENCES profiles(id),
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    resolution TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Events (for Analytics)
CREATE TABLE events (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS POLICIES

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE gigs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all profiles but only update their own
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Gigs: Location-based filtering for workers
CREATE POLICY "Workers see gigs in their city" ON gigs FOR SELECT 
USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'worker' 
    AND city = (SELECT city FROM profiles WHERE id = auth.uid())
    OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('provider', 'verifier', 'admin')
);

CREATE POLICY "Providers can manage their own gigs" ON gigs FOR ALL
USING (provider_id = auth.uid());

-- Applications: Workers can see their own, Providers can see apps for their gigs
CREATE POLICY "Workers can see their applications" ON applications FOR SELECT
USING (worker_id = auth.uid());

CREATE POLICY "Providers can see applications for their gigs" ON applications FOR SELECT
USING (EXISTS (SELECT 1 FROM gigs WHERE id = applications.gig_id AND provider_id = auth.uid()));

-- Wallets: Only owner can see their wallet
CREATE POLICY "Users can see their own wallet" ON wallets FOR SELECT
USING (user_id = auth.uid());

-- FUNCTIONS & TRIGGERS

-- Automatically create profile and wallet on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  
  INSERT INTO public.wallets (user_id, balance)
  VALUES (new.id, 0);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 11. Favorites Table
CREATE TABLE favorites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    gig_id UUID REFERENCES gigs(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, gig_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own favorites" ON favorites FOR ALL
USING (user_id = auth.uid());

-- Enable Realtime for Gigs
ALTER PUBLICATION supabase_realtime ADD TABLE gigs;

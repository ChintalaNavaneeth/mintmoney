import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your environment.');
}

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'worker' | 'provider' | 'verifier' | 'admin';
  city: string;
  avatar_url: string;
  rating_worker: number;
  rating_provider: number;
  verification_status: 'none' | 'pending' | 'verified' | 'rejected';
  workplace_name?: string;
  workplace_phone?: string;
  workplace_address?: string;
  workplace_category?: string;
  workplace_location?: string;
  workplace_images?: string[];
};

export type Gig = {
  id: string;
  provider_id: string;
  title: string;
  description: string;
  required_workers: number;
  budget: number;
  pay_type: 'hourly' | 'daily';
  city: string;
  start_time: string;
  end_time: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  upi_mandate_funded: boolean;
  created_at: string;
};

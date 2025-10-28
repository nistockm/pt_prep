import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

export interface Trainer {
  trainer_id: string;
  full_name: string;
  email: string;
  phone?: string;
  timezone?: string;
  code?: string;
  preferred_language?: 'en' | 'nl';
  created_at?: string;
}

export interface Client {
  client_id: string;
  trainer_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  birth_date?: string;
  goal?: string;
  code?: string;
  profile_picture_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Session {
  session_id: string;
  client_id: string;
  trainer_id: string;
  scheduled_start?: string;
  scheduled_end?: string;
  status: 'planned' | 'completed' | 'cancelled';
  created_at?: string;
}

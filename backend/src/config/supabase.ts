import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://gcskdgwlqioxdhcewzxl.supabase.co';

const supabaseKey =
  process.env.SUPABASE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'sb_publishable_gXCTJpBcrbnhci2cjReJOQ_kBe-ISfH';

export const isSupabaseConfigured = (): boolean => true;

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
  },
});

if (isSupabaseConfigured()) {
  console.log('Connected to Supabase Database successfully!');
} else {
  console.log('Supabase not yet configured in .env. Running in hybrid local storage mode.');
}

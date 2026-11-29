import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gcskdgwlqioxdhcewzxl.supabase.co';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_gXCTJpBcrbnhci2cjReJOQ_kBe-ISfH';

export const supabase = createClient(supabaseUrl, supabaseKey);

export function isSupabaseReady(): boolean {
  return Boolean(supabaseUrl && supabaseKey);
}

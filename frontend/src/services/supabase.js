import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hexxqalmotlaxvdtokcw.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_hRlh-KZm_ryVwJSwi3MplA_jlZZ1Eo6';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
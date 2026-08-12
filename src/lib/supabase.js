import { createClient } from '@supabase/supabase-js';

// Central Supabase client.
// If the backend URL/key ever changes, this is the ONLY runtime file to inspect.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn('Supabase environment variables are not configured. See .env.example.');
}

export const supabase = createClient(url || 'http://127.0.0.1', anonKey || 'missing-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

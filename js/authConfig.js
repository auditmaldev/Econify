/**
 * Econify Account Backend Configuration (Supabase)
 *
 * Fill in your public Supabase Project URL and Publishable / Anon Key below.
 * Both values are designed to be public in browser apps—all authorization
 * is enforced by Postgres Row Level Security (see supabase/schema.sql).
 *
 * NEVER place a Supabase service_role / secret key in this file.
 */
export const AUTH_CONFIG = {
  // Supabase Dashboard -> Project Settings -> Data API -> Project URL
  SUPABASE_URL: '',

  // Supabase Dashboard -> Project Settings -> API Keys -> anon / publishable key
  SUPABASE_ANON_KEY: ''
};

export function isAuthConfigured() {
  const rawUrl = String(AUTH_CONFIG.SUPABASE_URL || '').trim();
  const key = String(AUTH_CONFIG.SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || key.length < 20) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co');
  } catch {
    return false;
  }
}

export function getSupabaseBaseUrl() {
  return String(AUTH_CONFIG.SUPABASE_URL || '').trim().replace(/\/+$/, '');
}

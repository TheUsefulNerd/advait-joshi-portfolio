import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Public values (inlined at build time by next.config.ts from NEXT_PUBLIC_* or the old VITE_* vars).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const SUPABASE_URL = supabaseUrl ?? '';

// If the env vars are missing, don't crash the site: only the forms fail, and they show an error.
function unconfiguredClient(): SupabaseClient {
  if (typeof window !== 'undefined') {
    console.error('Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }
  const error = { message: 'Supabase is not configured', details: '', hint: '', code: 'NOT_CONFIGURED' };
  return {
    from: () => ({ insert: async () => ({ data: null, error }) }),
  } as unknown as SupabaseClient;
}

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient {
  if (!client) client = isSupabaseConfigured ? createClient(supabaseUrl!, supabaseAnonKey!) : unconfiguredClient();
  return client;
}

// ── Table type helpers (anon insert only) ─────────────────────────────────────

export interface QuestionInsert {
  content: string;
  name?: string | null;
  post_slug: string;
  post_context?: string | null;
  source: 'widget' | 'feedback_form';
}

export interface ContentFeedbackInsert {
  post_slug: string;
  clarity_rating?: number | null;
  style_rating?: number | null;
  comment?: string | null;
}

export interface SubscriberInsert {
  email: string;
}

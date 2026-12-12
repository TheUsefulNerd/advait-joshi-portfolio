import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// If the env vars are missing (e.g. not set in Vercel), don't crash the whole site:
// only the forms that write to Supabase fail, and they already show an error message.
function unconfiguredClient(): SupabaseClient {
  console.error(
    'Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY ' +
      '(locally in .env, on Vercel in Settings -> Environment Variables) and rebuild.'
  );
  const error = { message: 'Supabase is not configured', details: '', hint: '', code: 'NOT_CONFIGURED' };
  return {
    from: () => ({ insert: async () => ({ data: null, error }) }),
  } as unknown as SupabaseClient;
}

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : unconfiguredClient();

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

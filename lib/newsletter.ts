import { getSupabase } from './supabase';
import type { SubscriberInsert, QuestionInsert } from './supabase';

export type SubscribeResult = 'ok' | 'already' | 'error';

/**
 * Adds an (unconfirmed) subscriber. A database webhook then sends the
 * "Confirm your subscription" email (supabase/functions/welcome-email).
 */
export async function subscribeEmail(rawEmail: string): Promise<SubscribeResult> {
  const payload: SubscriberInsert = { email: rawEmail.trim().toLowerCase() };
  const { error } = await getSupabase().from('subscribers').insert(payload);
  if (!error) return 'ok';
  // 23505 = unique violation: this address is already on the list
  if (error.code === '23505') return 'already';
  console.error('Subscribe error:', error);
  return 'error';
}

/** Saves a message (contact postcard or a question on a post) to the `questions` table. */
export async function sendMessage(msg: QuestionInsert): Promise<boolean> {
  const { error } = await getSupabase().from('questions').insert(msg);
  if (error) console.error('Message error:', error);
  return !error;
}

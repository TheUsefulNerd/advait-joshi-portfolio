import { supabase } from './supabase';
import type { SubscriberInsert } from './supabase';

export type SubscribeResult = 'ok' | 'already' | 'error';

/**
 * Adds an (unconfirmed) subscriber. A database webhook then sends the
 * "Confirm your subscription" email (supabase/functions/welcome-email).
 */
export async function subscribeEmail(rawEmail: string): Promise<SubscribeResult> {
  const payload: SubscriberInsert = { email: rawEmail.trim().toLowerCase() };
  const { error } = await supabase.from('subscribers').insert(payload);
  if (!error) return 'ok';
  // 23505 = unique violation: this address is already on the list
  if (error.code === '23505') return 'already';
  console.error('Subscribe error:', error);
  return 'error';
}

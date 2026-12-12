-- Newsletter hardening. Run once in Supabase Dashboard -> SQL Editor.
-- Safe to re-run.

-- 1. Anonymous visitors may only insert an UNCONFIRMED subscriber.
--    (Before: WITH CHECK (true) let anyone insert {"confirmed": true} via the REST API
--    and skip the confirmation email.)
DROP POLICY IF EXISTS "Allow anonymous inserts for subscribers" ON public.subscribers;
CREATE POLICY "Allow anonymous inserts for subscribers"
  ON public.subscribers FOR INSERT TO anon
  WITH CHECK (confirmed IS NOT TRUE AND email = lower(trim(email)));

-- 2. Every subscriber must have a token (used for confirm + unsubscribe links).
UPDATE public.subscribers SET unsubscribe_token = gen_random_uuid() WHERE unsubscribe_token IS NULL;
ALTER TABLE public.subscribers ALTER COLUMN unsubscribe_token SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_unsubscribe_token_key ON public.subscribers (unsubscribe_token);

-- 3. One row per address regardless of case ("A@x.com" == "a@x.com").
--    If this fails, you already have case-duplicates: delete the extras first.
UPDATE public.subscribers SET email = lower(trim(email)) WHERE email <> lower(trim(email));
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_email_lower_key ON public.subscribers (lower(email));

-- 4. Optional: existing subscribers signed up before confirmation existed.
--    Uncomment to treat them as confirmed (or leave them and re-send confirmations).
-- UPDATE public.subscribers SET confirmed = true WHERE confirmed IS NOT TRUE;

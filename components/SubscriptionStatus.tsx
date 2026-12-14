'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SUPABASE_URL } from '@/lib/supabase';

// Landing page for the links in newsletter emails (see supabase/functions/subscription).
//   ?status=confirmed | invalid | error
//   ?action=unsubscribe&token=…  -> asks before unsubscribing (protects against link scanners)

const MESSAGES: Record<string, { em: string; title: string; body: string }> = {
  confirmed: { em: '🎉', title: "You're subscribed!", body: "Thanks for confirming. You'll get an email whenever I publish a new post." },
  unsubscribed: { em: '👋', title: "You're unsubscribed", body: "You won't get any more emails from me. Changed your mind? You can subscribe again from the blog." },
  invalid: { em: '⌛', title: 'This link has expired', body: "The link is invalid or was already used. If you're unsubscribing, you're probably already off the list." },
  error: { em: '😕', title: 'Something went wrong', body: 'Please try the link again in a minute. If it keeps failing, reply to any of my emails and I will sort it out.' },
};

export function SubscriptionStatus() {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState('');
  const [action, setAction] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setToken(p.get('token') ?? '');
    setAction(p.get('action'));
    setStatus(p.get('status'));
    setReady(true);
  }, []);

  if (!ready) return <div className="card center" style={{ minHeight: 200 }} />;

  const ask = !status && action === 'unsubscribe' && token;
  const msg = ask ? { em: '✉️', title: 'Unsubscribe?', body: "You'll stop getting emails about new posts." } : MESSAGES[status ?? ''] ?? MESSAGES.invalid;

  const unsubscribe = async () => {
    setBusy(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/subscription?action=unsubscribe&token=${encodeURIComponent(token)}`, { method: 'POST' });
      setStatus(res.ok ? 'unsubscribed' : res.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card center" role="status">
      <div className="em">{msg.em}</div>
      <h2>{msg.title}</h2>
      <p>{msg.body}</p>
      {ask ? (
        <button className="go" type="button" onClick={unsubscribe} disabled={busy}>{busy ? 'Unsubscribing...' : 'Yes, unsubscribe me'}</button>
      ) : (
        <Link className="go" href="/blog">Go to the blog</Link>
      )}
    </div>
  );
}

'use client';

import { useId, useState } from 'react';
import { subscribeEmail } from '@/lib/newsletter';

/** Newsletter signup. Inserts an unconfirmed subscriber; Supabase then sends the confirmation email. */
export function SubscribeForm({
  button = 'Subscribe',
  buttonStyle,
  done = 'Almost there! Check your inbox to confirm.',
}: {
  button?: string;
  buttonStyle?: React.CSSProperties;
  done?: string;
}) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  if (state === 'done') return <div className="form-msg" role="status">{done}</div>;

  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!email.trim()) return;
          setState('busy');
          const r = await subscribeEmail(email);
          setState(r === 'error' ? 'error' : 'done');
        }}
      >
        <label className="sr-only" htmlFor={id}>Email address</label>
        <input id={id} type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button disabled={state === 'busy'} style={buttonStyle}>{state === 'busy' ? '...' : button}</button>
      </form>
      {state === 'error' && <span className="form-err" role="alert">Something went wrong. Please try again.</span>}
    </>
  );
}

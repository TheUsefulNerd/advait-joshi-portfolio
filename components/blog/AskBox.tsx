'use client';

import Link from 'next/link';
import { useState } from 'react';
import { sendMessage } from '@/lib/newsletter';

/** "Questions about this post?" Saved to the `questions` table (same as the old floating widget). */
export function AskBox({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  return (
    <div className="ask">
      <b>Questions about this post?</b>
      <p>Ask me anything, or tell me what was confusing. The best questions become future posts.</p>
      {state === 'done' ? (
        <p className="form-msg" role="status" style={{ padding: '12px 0 0' }}>Got it, thank you! 🙏</p>
      ) : open ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!text.trim()) return;
            setState('busy');
            const ok = await sendMessage({ content: text.trim(), name: name.trim() || null, post_slug: slug, post_context: title, source: 'widget' });
            setState(ok ? 'done' : 'error');
          }}
        >
          <label className="sr-only" htmlFor="ask-q">Your question</label>
          <textarea id="ask-q" required placeholder="Your question..." value={text} onChange={(e) => setText(e.target.value)} />
          <label className="sr-only" htmlFor="ask-n">Your name (optional)</label>
          <input id="ask-n" placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="row">
            <button disabled={state === 'busy'}>{state === 'busy' ? 'Sending...' : 'Send question'}</button>
            {state === 'error' && <span className="form-err" role="alert">Couldn&apos;t send. Please try again.</span>}
          </div>
        </form>
      ) : (
        <div className="row" style={{ marginTop: 14 }}>
          <button type="button" onClick={() => setOpen(true)}>Ask a question</button>
          <Link className="fb2" href={`/blog/feedback?post=${slug}`}>Give feedback on this post →</Link>
        </div>
      )}
    </div>
  );
}

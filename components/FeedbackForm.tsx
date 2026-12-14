'use client';

import { useEffect, useState } from 'react';
import { getSupabase, type ContentFeedbackInsert } from '@/lib/supabase';

export function FeedbackForm() {
  const [post, setPost] = useState('');
  const [comment, setComment] = useState('');
  const [clarity, setClarity] = useState<number | null>(null);
  const [style, setStyle] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('post');
    if (p) setPost(p);
  }, []);

  if (state === 'done') {
    return (
      <div className="card center" role="status">
        <div className="em">🙏</div><h2>Thank you!</h2><p>Your feedback has been recorded and will help improve future posts.</p>
      </div>
    );
  }

  const rating = (label: string, val: number | null, set: (n: number) => void) => (
    <>
      <label>{label}</label>
      <div className="rate" role="group" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className={val === n ? 'on' : ''} aria-pressed={val === n} onClick={() => set(n)}>{n}</button>
        ))}
      </div>
    </>
  );

  return (
    <form
      className="card"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        setState('busy');
        const payload: ContentFeedbackInsert = { post_slug: post.trim(), clarity_rating: clarity, style_rating: style, comment: comment.trim() };
        const { error } = await getSupabase().from('content_feedback').insert(payload);
        if (error) console.error('Feedback error:', error);
        setState(error ? 'error' : 'done');
      }}
    >
      <label htmlFor="fb-post">Which post are you writing about?</label>
      <input id="fb-post" value={post} onChange={(e) => setPost(e.target.value)} placeholder="Title or topic of the post" />
      {rating('Clarity (1-5)', clarity, setClarity)}
      {rating('Writing style (1-5)', style, setStyle)}
      <label htmlFor="fb-c">Your feedback *</label>
      <textarea id="fb-c" required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What worked, what didn't, what you'd like explained differently..." />
      {state === 'error' && <span className="form-err" role="alert">Something went wrong. Please try again.</span>}
      <button className="go full" disabled={state === 'busy' || !comment.trim()}>{state === 'busy' ? 'Sending...' : 'Send feedback'}</button>
    </form>
  );
}

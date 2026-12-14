'use client';

import { useEffect, useState } from 'react';
import { sendMessage } from '@/lib/newsletter';
import { CONTACT_EMAIL } from '@/lib/site';

/**
 * The contact postcard. Messages are saved to the `questions` table
 * (post_slug = "contact", the reply address in post_context), next to post questions.
 */
export function Postcard() {
  const [note, setNote] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState(''); // honeypot: real people never fill this
  const [state, setState] = useState<'idle' | 'busy' | 'flying' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() || !email.trim()) return;
    setState('busy');
    const ok = trap
      ? true
      : await sendMessage({
          content: note.trim(),
          name: name.trim() || null,
          post_slug: 'contact',
          post_context: `Reply to: ${email.trim()}`,
          source: 'widget',
        });
    if (!ok) return setState('error');
    setState('flying');
    setTimeout(() => setState('done'), 950);
  };

  if (state === 'done') {
    return (
      <div className="thanks" style={{ display: 'block' }} role="status">
        <div>📬</div><b>Postcard delivered!</b><p>I&apos;ll write back within 2 days.</p>
      </div>
    );
  }

  return (
    <form className={`card2${state === 'flying' ? ' flown' : ''}`} onSubmit={submit}>
      <div className="l">
        <div className="hd" aria-hidden="true">Hey Advait,</div>
        <label className="sr-only" htmlFor="pc-note">Your message</label>
        <textarea id="pc-note" required placeholder="Write your note here..." value={note} onChange={(e) => setNote(e.target.value)} maxLength={5000} />
      </div>
      <div className="r">
        <div className="stamp" aria-hidden="true">🌊<small>ADVAITSZONE</small></div>
        <div className="pm" aria-hidden="true">HYDERABAD<br />★ {new Date().getFullYear()} ★<br />IST</div>
        <div className="to">TO<b>Advait Joshi, Hyderabad</b></div>
        <div className="ln"><label htmlFor="pc-name">FROM (YOUR NAME)</label><input id="pc-name" placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} /></div>
        <div className="ln"><label htmlFor="pc-email">REPLY TO (YOUR EMAIL)</label><input id="pc-email" type="email" required placeholder="jane@company.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} /></div>
        <input className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
        <div className="pbtn">
          <button disabled={state === 'busy' || state === 'flying'}>{state === 'busy' ? 'Sending...' : 'Send postcard ✈'}</button>
          {state === 'error' && (
            <span className="form-err" role="alert">Couldn&apos;t send it. Please try again, or email me at {CONTACT_EMAIL}.</span>
          )}
        </div>
      </div>
    </form>
  );
}

/** Email that copies itself on click. */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <a className="cp" href={`mailto:${CONTACT_EMAIL}`}
      onClick={(e) => { if (navigator.clipboard) { e.preventDefault(); navigator.clipboard.writeText(CONTACT_EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1600); } }}>
      {copied ? 'Copied ✓' : CONTACT_EMAIL}
    </a>
  );
}

/** Advait's local time in Hyderabad. */
export function LocalTime() {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }));
    f();
    const id = setInterval(f, 20000);
    return () => clearInterval(id);
  }, []);
  return <span>{t || '--:--'}</span>;
}

import { useState } from 'react';
import { Mail } from 'lucide-react';
import { subscribeEmail, type SubscribeResult } from '@/lib/newsletter';

// Inline newsletter signup for the blog home page. Uses the blog design tokens (blog.css).
export function SubscribeBox() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | SubscribeResult>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setStatus(await subscribeEmail(email));
  };

  return (
    <section
      aria-labelledby="subscribe-heading"
      className="rounded-xl p-5 sm:p-6"
      style={{ background: 'var(--blog-bg-secondary)', border: '1px solid var(--blog-border)' }}
    >
      {status === 'ok' ? (
        <div>
          <p id="subscribe-heading" style={{ fontWeight: 600, margin: 0, color: 'var(--blog-text)' }}>
            Almost there! Check your inbox.
          </p>
          <p style={{ fontSize: '0.9rem', margin: '0.25rem 0 0', color: 'var(--blog-text-muted)' }}>
            I've sent you a confirmation email. Click the link in it and you're on the list.
          </p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
          <div className="lg:flex-1">
            <h2
              id="subscribe-heading"
              className="flex items-center gap-2"
              style={{ fontSize: '1.05rem', fontWeight: 600, margin: 0, padding: 0, border: 'none', color: 'var(--blog-text)' }}
            >
              <Mail className="w-4 h-4" style={{ color: 'var(--blog-accent)' }} aria-hidden="true" />
              Get new posts in your inbox
            </h2>
            <p style={{ fontSize: '0.9rem', margin: '0.25rem 0 0', color: 'var(--blog-text-muted)', maxWidth: 'none' }}>
              Deep dives on building real AI systems. No spam, unsubscribe anytime.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 lg:w-[420px]">
            <label htmlFor="subscribe-email" className="sr-only">Email address</label>
            <input
              id="subscribe-email"
              className="blog-input"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'submitting') setStatus('idle');
              }}
              required
            />
            <button
              type="submit"
              className="blog-submit-btn whitespace-nowrap"
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      )}

      {status === 'already' && (
        <p role="status" style={{ fontSize: '0.85rem', margin: '0.75rem 0 0', color: 'var(--blog-text-muted)' }}>
          You're already on the list. If you never confirmed, check your inbox (and spam) for the confirmation email.
        </p>
      )}
      {status === 'error' && (
        <p role="alert" style={{ fontSize: '0.85rem', margin: '0.75rem 0 0', color: '#C0392B' }}>
          Something went wrong. Please try again in a moment.
        </p>
      )}
    </section>
  );
}

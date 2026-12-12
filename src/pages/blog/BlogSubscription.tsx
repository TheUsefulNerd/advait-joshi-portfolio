import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import '../../styles/blog.css';

// Landing page for the links in newsletter emails (see supabase/functions/subscription).
//   ?status=confirmed | invalid | error
//   ?action=unsubscribe&token=…  -> asks before unsubscribing (protects against link scanners)

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

const messages: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "You're subscribed!",
    body: "Thanks for confirming. You'll get an email whenever I publish a new post.",
  },
  unsubscribed: {
    title: "You're unsubscribed",
    body: "You won't get any more emails from me. Changed your mind? You can subscribe again from any blog post.",
  },
  invalid: {
    title: 'This link has expired',
    body: "The link is invalid or was already used. If you're unsubscribing, you're probably already off the list.",
  },
  error: {
    title: 'Something went wrong',
    body: 'Please try the link again in a minute. If it keeps failing, reply to any of my emails and I will sort it out.',
  },
};

const BlogSubscription = () => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [status, setStatus] = useState<string | null>(params.get('status'));
  const [submitting, setSubmitting] = useState(false);

  const askToUnsubscribe = !status && params.get('action') === 'unsubscribe' && token;

  const unsubscribe = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/functions/v1/subscription?action=unsubscribe&token=${encodeURIComponent(token)}`,
        { method: 'POST' }
      );
      setStatus(res.ok ? 'unsubscribed' : res.status === 400 ? 'invalid' : 'error');
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  const message = askToUnsubscribe
    ? { title: 'Unsubscribe?', body: "You'll stop getting emails about new posts." }
    : messages[status ?? ''] ?? messages.invalid;

  return (
    <div className="blog-page">
      <SEO title="Newsletter" url="/blog/subscription" />
      <div className="max-w-xl mx-auto px-6 py-16 text-center">
        <h1>{message.title}</h1>
        <p style={{ color: 'var(--blog-text-muted)', marginLeft: 'auto', marginRight: 'auto' }}>{message.body}</p>

        {askToUnsubscribe ? (
          <button
            type="button"
            onClick={unsubscribe}
            disabled={submitting}
            className="blog-submit-btn"
            style={{ padding: '0.6rem 1.5rem' }}
          >
            {submitting ? 'Unsubscribing...' : 'Yes, unsubscribe me'}
          </button>
        ) : (
          <Link to="/blog" className="blog-submit-btn no-underline" style={{ display: 'inline-block', padding: '0.6rem 1.5rem' }}>
            Go to the blog
          </Link>
        )}
      </div>
    </div>
  );
};

export default BlogSubscription;

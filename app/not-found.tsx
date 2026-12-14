import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { PageTop } from '@/components/PageTop';
import './styles/simple.css';

export default function NotFound() {
  return (
    <>
      <div className="pg-simple">
        <PageTop />
        <div className="box" style={{ marginTop: 90 }}>
          <div className="card center">
            <div className="em">🧭</div>
            <h2>This page wandered off.</h2>
            <p>The link might be old, or the page moved. Let&apos;s get you back somewhere good.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link className="go" href="/">Go home</Link>
              <Link className="go" href="/blog" style={{ background: 'transparent', color: 'var(--text)', border: '1.5px solid var(--line)' }}>Read the blog</Link>
            </div>
          </div>
        </div>
      </div>
      <div style={{ height: 140 }} />
      <Footer />
    </>
  );
}

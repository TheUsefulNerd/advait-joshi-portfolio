import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyEmail, LocalTime, Postcard } from '@/components/contact/Postcard';
import { Footer } from '@/components/Footer';
import { PageHeader, PageTop } from '@/components/PageTop';
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from '@/lib/site';
import '../styles/contact.css';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to Advait Joshi: roles, projects, collaborations or just saying hi.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <div className="pg-contact">
        <PageTop />
        <PageHeader title="Write to me." sub="Old-school, but with fewer stamps. Drop me a note and it lands straight in my inbox." />
        <div className="pcw">
          <Postcard />
          <div className="under">
            <span>Prefer email? <CopyEmail /> · It&apos;s <LocalTime /> here</span>
            <div className="socr">
              <a className="s" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer"><span style={{ background: '#0a66c2' }}>in</span>LinkedIn</a>
              <a className="s" href={GITHUB_URL} target="_blank" rel="noopener noreferrer"><span style={{ background: '#24292f' }}>GH</span>GitHub</a>
              <a className="s" href={RESUME_URL} target="_blank" rel="noopener"><span style={{ background: 'linear-gradient(135deg,#0e7490,#14b8a6)' }}>CV</span>Resume</a>
              <Link className="s" href="/youtube"><span style={{ background: '#e11d48' }}>▶</span>YouTube · soon</Link>
            </div>
          </div>
        </div>
      </div>
      <div style={{ height: 110 }} />
      <Footer compact />
    </>
  );
}

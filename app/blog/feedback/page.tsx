import type { Metadata } from 'next';
import { FeedbackForm } from '@/components/FeedbackForm';
import { Footer } from '@/components/Footer';
import { PageHeader, PageTop } from '@/components/PageTop';
import '../../styles/simple.css';

export const metadata: Metadata = {
  title: 'Feedback',
  description: 'Help Advait write better: honest feedback on his blog posts.',
  alternates: { canonical: '/blog/feedback' },
};

export default function FeedbackPage() {
  return (
    <>
      <div className="pg-simple">
        <PageTop />
        <PageHeader title="Feedback." sub="Help me write better. Your honest feedback shapes future posts." />
        <div className="box"><FeedbackForm /></div>
      </div>
      <div style={{ height: 110 }} />
      <Footer />
    </>
  );
}

import type { Metadata } from 'next';
import { Footer } from '@/components/Footer';
import { PageTop } from '@/components/PageTop';
import { SubscriptionStatus } from '@/components/SubscriptionStatus';
import '../../styles/simple.css';

export const metadata: Metadata = {
  title: 'Newsletter',
  robots: { index: false },
  alternates: { canonical: '/blog/subscription' },
};

export default function SubscriptionPage() {
  return (
    <>
      <div className="pg-simple">
        <PageTop />
        <div className="box" style={{ marginTop: 90 }}><SubscriptionStatus /></div>
      </div>
      <div style={{ height: 140 }} />
      <Footer />
    </>
  );
}

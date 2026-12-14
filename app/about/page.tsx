import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AboutTabs } from '@/components/about/AboutTabs';
import { Footer } from '@/components/Footer';
import { PageTop } from '@/components/PageTop';
import { formatUpdateDate, getUpdates } from '@/lib/content';
import { RESUME_URL } from '@/lib/site';
import '../styles/about.css';

export const metadata: Metadata = {
  title: 'About',
  description: "About Advait Joshi: a 21-year-old AI engineer from Hyderabad. Recent updates, experience at Eligere.ai, DRDO and Techpeek, and how this site came to be.",
  alternates: { canonical: '/about' },
};

// ── Experience & education (edit here) ──────────────────────────────────────
const EXPERIENCE = [
  { when: 'Present', current: true, role: 'AI & SWE Intern', org: 'Eligere.ai', desc: 'Evaluating and hardening LLM products in enterprise pilots: test harnesses, LLM-as-judge experiments and production bug hunts.', loc: 'Hyderabad' },
  { when: '2025', role: 'MLE Intern', org: 'Techpeek', desc: 'Enterprise AI platform for law firms, built on ActivityWatch.', loc: 'Bangalore' },
  { when: '2025', role: 'AI Engineer Intern', org: 'DRDO – RCI', desc: 'Multi-route RAG chatbot for the DRDO intranet. 3× faster inference with quantized LLaMA.', loc: 'Hyderabad' },
];
const EDUCATION = [{ when: '2023 – 27', role: 'B.Tech CSE (Data Science)', org: 'SVIT, Hyderabad', desc: 'CGPA 8.14 / 10', loc: '' }];

type Row = { when: string; current?: boolean; role: string; org: string; desc: string; loc: string };
function Timeline({ rows }: { rows: Row[] }) {
  return (
    <div className="tl2">
      {rows.map((r) => (
        <div className="r2" key={r.role + r.org}>
          <div className="y">{r.current ? <span className="pres">{r.when}</span> : r.when}</div>
          <div><div className="ro">{r.role}</div><div className="co">{r.org}</div><div className="ds">{r.desc}</div></div>
          <div className="loc">{r.loc}</div>
        </div>
      ))}
    </div>
  );
}

export default function AboutPage() {
  const updates = getUpdates();
  const years = [...new Set(updates.map((u) => u.date.slice(0, 4)))];

  const updatesPane = (
    <>
      {years.map((y) => (
        <div className="yr" key={y}>
          <div className="y">{y}</div>
          <div className="ul">
            {updates.filter((u) => u.date.startsWith(y)).map((u) => (
              <div className="ui" id={u.id} key={u.id}>
                <div className="ic" style={{ background: u.color }} aria-hidden="true">{u.icon}</div>
                <div>
                  <div className="t">{u.title}</div>
                  <div className="s">{u.text}</div>
                  {u.link && (/^https?:/.test(u.link)
                    ? <a className="lk" href={u.link} target="_blank" rel="noopener noreferrer">{u.linkText} ↗</a>
                    : <Link className="lk" href={u.link}>{u.linkText} →</Link>)}
                </div>
                <div className="d">{formatUpdateDate(u.date, u.monthOnly)}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );

  const experiencePane = (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Experience</h2>
        <a className="btn" href={RESUME_URL} target="_blank" rel="noopener">Download resume ↓</a>
      </div>
      <Timeline rows={EXPERIENCE} />
      <div style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Education</h2>
        <div style={{ marginTop: 10 }}><Timeline rows={EDUCATION} /></div>
      </div>
    </>
  );

  const sitePane = (
    <>
      <p>This is <b>advaitszone</b>, my corner of the internet. I built it to have one place for everything I make, learn and care about: AI engineering, lifestyle, grooming, my move to Germany, and the plans in between.</p>
      <p>It&apos;s built with <b>Next.js</b> and deployed on <b>Vercel</b>, with the newsletter running on <b>Supabase</b> and <b>Resend</b>. Posts, projects, updates and bookmarks are plain markdown files.</p>
      <p>The colour is Lagoon teal, picked with a little help from my mom.</p>
    </>
  );

  return (
    <>
      <div className="pg-about">
        <PageTop />
        <header className="ah">
          <h1>About <em>me.</em></h1>
          <div className="intro">
            <Image src="/images/advait.jpg" alt="Advait Joshi" width={64} height={64} />
            <p>I&apos;m Advait, a 21-year-old AI engineer from Hyderabad. Here&apos;s what I&apos;ve been up to, where I&apos;ve worked, and how this site came to be.</p>
          </div>
          <AboutTabs panes={{ updates: updatesPane, experience: experiencePane, site: sitePane }} />
        </header>
      </div>
      <Footer />
    </>
  );
}

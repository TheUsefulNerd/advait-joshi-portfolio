import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { PageHeader, PageTop } from '@/components/PageTop';
import { ProjectGrid } from '@/components/projects/ProjectGrid';
import { STATUS_CHIP } from '@/lib/projectStatus';
import { allProjects, type Project } from '@/lib/projects';
import '../styles/projects.css';

export const metadata: Metadata = {
  title: 'Projects',
  description: "Things Advait Joshi has built, measured and shipped: AI systems, RAG pipelines and more, each with a case study.",
  alternates: { canonical: '/projects' },
};

function FeaturedCover({ p }: { p: Project }) {
  if (p.cover) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.cover} alt="" />;
  }
  if (p.slug === 'comparative-rag-lab') {
    return (
      <div className="pipe" aria-hidden="true">
        <div className="rw"><span className="lb">INGEST</span><span className="nd w">Parse</span><span className="nd w">Chunk</span><span className="nd w">Embed</span><span className="nd">Guard</span></div>
        <div className="rw"><span className="lb">INFER</span><span className="nd">Query</span><span className="nd">Retrieve</span><span className="nd">LLM</span><span className="nd">Guard</span></div>
        <div className="rw"><span className="lb">EVAL</span><span className="nd w" style={{ flex: 4 }}>30-question golden dataset ✓</span></div>
      </div>
    );
  }
  if (p.slug === 'aegis') {
    return (
      <div className="pipe" aria-hidden="true">
        <div className="rw"><span className="lb">INPUT</span><span className="nd w">Redact</span><span className="nd">Fingerprint</span><span className="nd">Injection gate</span></div>
        <div className="rw"><span className="lb">RESOLVE</span><span className="nd w">Patterns</span><span className="nd">AI</span><span className="nd">Human</span></div>
        <div className="rw"><span className="lb">VERDICT</span><span className="nd w" style={{ flex: 2 }}>Deterministic rules</span><span className="nd">Signed PDF</span></div>
      </div>
    );
  }
  return <span className="bigem" aria-hidden="true">{p.emoji ?? '🛠️'}</span>;
}

export default function ProjectsPage() {
  const featured = allProjects.find((p) => p.featured) ?? allProjects[0];
  const rest = allProjects.filter((p) => p !== featured);
  const chip = featured ? STATUS_CHIP[featured.status] ?? STATUS_CHIP['In progress'] : null;

  return (
    <>
      <div className="pg-projects">
        <PageTop />
        <PageHeader title="Projects." sub="Things I've built, measured and shipped. Each one comes with the why, the how, and what I learned." />
        <div className="wrap">
          {featured && chip && (
            <div className="feat">
              <div className="cvp"><FeaturedCover p={featured} /></div>
              <div className="tx">
                <div className="k"><span className={`chip ${chip[0]}`}>{chip[1]}</span><span className="chip ch-read">FEATURED</span></div>
                <h2 className="fh">{featured.title}</h2>
                <p>{featured.tagline}</p>
                <div className="stk">{featured.tags.map((t) => <span key={t}>{t}</span>)}</div>
                {featured.stages ? (
                  <div className="prog2">
                    <div className="plab"><span>Series progress</span><span>{featured.stagesDone ?? 0} of {featured.stages} stages</span></div>
                    <div className="steps">{Array.from({ length: featured.stages }, (_, i) => <i key={i} className={i < (featured.stagesDone ?? 0) ? 'd' : ''} />)}</div>
                  </div>
                ) : null}
                <div className="acts">
                  {featured.seriesUrl && <Link className="b1" href={featured.seriesUrl}>Read the series →</Link>}
                  <Link className={featured.seriesUrl ? 'b2' : 'b1'} href={`/projects/${featured.slug}`}>Case study</Link>
                  {featured.videoUrl && <a className="b2" href={featured.videoUrl} target="_blank" rel="noopener noreferrer">Watch the demo ↗</a>}
                  {featured.githubUrl && <a className="b2" href={featured.githubUrl} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
                  {featured.liveUrl && <a className="b2" href={featured.liveUrl} target="_blank" rel="noopener noreferrer">Try it live ↗</a>}
                </div>
              </div>
            </div>
          )}
          <ProjectGrid
            projects={rest.map((p) => ({
              slug: p.slug, title: p.title, tagline: p.tagline, status: p.status, tags: p.tags,
              cover: p.cover, emoji: p.emoji, liveUrl: p.liveUrl, githubUrl: p.githubUrl, videoUrl: p.videoUrl,
            }))}
          />
          <div className="idea">
            <div><b>Have an idea we could build together?</b><p>I&apos;m always up for an interesting problem.</p></div>
            <Link className="b1" href="/contact">Get in touch →</Link>
          </div>
        </div>
      </div>
      <div style={{ height: 110 }} />
      <Footer />
    </>
  );
}

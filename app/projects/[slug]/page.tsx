import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { Footer } from '@/components/Footer';
import { STATUS_CHIP } from '@/lib/projectStatus';
import { allProjects, getProject, getVideoEmbed } from '@/lib/projects';
import '../../styles/post.css';
import '../../styles/projects.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return allProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title: p.title, description: p.tagline, url: `/projects/${p.slug}`, ...(p.cover ? { images: [p.cover] } : {}) },
  };
}

function DemoVideo({ url, title }: { url: string; title: string }) {
  const v = getVideoEmbed(url);
  if (v.kind === 'iframe')
    return (
      <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--line)' }}>
        <iframe src={v.src} title={`${title} demo`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
      </div>
    );
  if (v.kind === 'file') return <video src={v.src} controls preload="metadata" style={{ width: '100%', borderRadius: 20 }} />;
  return <p><a href={v.src} target="_blank" rel="noopener noreferrer">Watch the demo ↗</a></p>;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const chip = STATUS_CHIP[p.status] ?? STATUS_CHIP['In progress'];

  return (
    <>
      <div className="pg-post pg-projects">
        <div className="ptop">
          <Link className="lg" href="/"><i>a</i>advaitszone</Link>
          <Link className="back" href="/projects">← <span>All projects</span></Link>
        </div>
        <header className="ph">
          <div className="cats"><span className={`chip ${chip[0]}`}>{chip[1]}</span></div>
          <h1>{p.title}</h1>
          <p className="lead">{p.tagline}</p>
          <div className="stk" style={{ justifyContent: 'center' }}>{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
          <div className="acts" style={{ justifyContent: 'center' }}>
            {p.liveUrl && <a className="b1" href={p.liveUrl} target="_blank" rel="noopener noreferrer">Try it live ↗</a>}
            {p.seriesUrl && <Link className={p.liveUrl ? 'b2' : 'b1'} href={p.seriesUrl}>Read the series →</Link>}
            {p.videoUrl && <a className="b2" href="#demo">Watch the demo ▶</a>}
            {p.githubUrl && <a className="b2" href={p.githubUrl} target="_blank" rel="noopener noreferrer">Source code ↗</a>}
          </div>
          {p.sleeps && p.liveUrl && <p style={{ fontSize: 13, color: 'var(--faint)', marginTop: 14 }}>Hosted on a free tier that sleeps when idle, so the first load can take up to a minute.</p>}
        </header>
        {p.cover && (
          <div className="pcv">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover} alt="" style={{ width: '100%', borderRadius: 26, border: '1px solid var(--line)' }} />
          </div>
        )}
        <div className="pw" style={{ gridTemplateColumns: 'minmax(0,700px)' }}>
          <article className="art">
            {p.videoUrl && <section id="demo" style={{ marginBottom: 40 }}><DemoVideo url={p.videoUrl} title={p.title} /></section>}
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug]}
              components={{
                h2: ({ node: _n, ...props }) => <h2 className="ah" {...props} />,
                table: ({ node: _n, ...props }) => <div className="tw"><table {...props} /></div>,
                a: ({ node: _n, href, ...props }) => {
                  const external = /^https?:\/\//.test(href ?? '');
                  return <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} />;
                },
              }}
            >
              {p.content}
            </ReactMarkdown>
          </article>
        </div>
      </div>
      <div style={{ height: 110 }} />
      <Footer />
    </>
  );
}

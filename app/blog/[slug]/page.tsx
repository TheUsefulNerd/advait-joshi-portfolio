import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { AskBox } from '@/components/blog/AskBox';
import { PostCard } from '@/components/blog/PostCard';
import { PostCover } from '@/components/blog/PostCover';
import { ReadingProgress, Toc } from '@/components/blog/PostChrome';
import type { PostSummary } from '@/components/blog/types';
import { Footer } from '@/components/Footer';
import { SubscribeForm } from '@/components/SubscribeForm';
import { formatDate, getAllPosts, getPost, type Post } from '@/lib/posts';
import { AUTHOR, absoluteUrl } from '@/lib/site';
import '../../styles/post.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      authors: [AUTHOR],
      tags: post.tags,
      ...(post.image ? { images: [post.image] } : {}),
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description, ...(post.image ? { images: [post.image] } : {}) },
  };
}

function summary(p: Post): PostSummary {
  return {
    slug: p.slug, title: p.title, description: p.description, date: p.date, dateLabel: formatDate(p.date),
    category: p.category, categoryLabel: p.categoryLabel, emoji: p.emoji, tags: p.tags, readMinutes: p.readMinutes, image: p.image,
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const others = getAllPosts().filter((p) => p.slug !== post.slug);
  const related = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { '@type': 'Person', name: AUTHOR, url: absoluteUrl('/about') },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    ...(post.image ? { image: post.image } : {}),
  };

  return (
    <>
    <div className="pg-post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />
      <div className="ptop">
        <Link className="lg" href="/"><i>a</i>advaitszone</Link>
        <Link className="back" href="/blog">← <span>All posts</span></Link>
      </div>
      <header className="ph">
        <div className="cats">
          <Link href={`/blog?cat=${post.category}`}>{post.categoryLabel.toUpperCase()}</Link>
          {post.tags[0] && <Link href="/blog">{post.tags[0].toUpperCase()}</Link>}
        </div>
        <h1>{post.title}</h1>
        <p className="lead">{post.description}</p>
        <div className="au">
          <Image src="/images/advait.jpg" alt="" width={40} height={40} />
          <div><b>{AUTHOR}</b><time dateTime={post.date}>{formatDate(post.date)}</time></div>
          <span className="dot" />
          <span className="rt2">{post.readMinutes} min read</span>
        </div>
      </header>
      <div className="pcv"><PostCover category={post.category} emoji={post.emoji} title={post.title} image={post.image} /></div>

      <div className="pw">
        <Toc title={post.title} />
        <article className="art">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug]}
            components={{
              h2: ({ node: _n, ...props }) => <h2 className="ah" {...props} />,
              blockquote: ({ node, ...props }) => {
                // A quote that only holds a heading ("> ## The prompt I used:") is a section label, not a box
                const kids = (node?.children ?? []).filter((c) => c.type === 'element');
                const onlyHeading = kids.length > 0 && kids.every((c) => c.type === 'element' && /^h[1-6]$/.test(c.tagName));
                return onlyHeading ? <div className="qlabel">{props.children}</div> : <blockquote className="call" {...props} />;
              },
              table: ({ node: _n, ...props }) => <div className="tw"><table {...props} /></div>,
              a: ({ node: _n, href, ...props }) => {
                const external = /^https?:\/\//.test(href ?? '');
                return <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} />;
              },
              // eslint-disable-next-line @next/next/no-img-element
              img: ({ node: _n, alt, ...props }) => <img alt={alt ?? ''} loading="lazy" {...props} />,
            }}
          >
            {post.content}
          </ReactMarkdown>

          <div className="af"><div className="tags">{post.tags.map((t) => <span key={t}>{t}</span>)}</div></div>
          <div className="ab2">
            <Image src="/images/advait.jpg" alt="" width={64} height={64} />
            <div><b>Written by {AUTHOR}</b><p>AI engineer, writing about what I build, learn and plan. <Link href="/about">More about me →</Link></p></div>
          </div>
          <AskBox slug={post.slug} title={post.title} />
        </article>
      </div>

      {related.length > 0 && (
        <section className="nx">
          <div className="hh"><h3>Keep reading.</h3><Link href="/blog">All posts →</Link></div>
          <div className="grid">{related.map((p) => <PostCard key={p.slug} post={summary(p)} />)}</div>
        </section>
      )}

      </div>
      <section className="loop" id="loop">
        <div className="in2">
          <div><h3>Want to stay in the loop?</h3><p>Get new posts in your inbox. One email per post, unsubscribe anytime.</p></div>
          <SubscribeForm />
        </div>
      </section>
      <Footer />
    </>
  );
}

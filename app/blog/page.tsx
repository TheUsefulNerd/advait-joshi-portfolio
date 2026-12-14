import type { Metadata } from 'next';
import { BlogIndex } from '@/components/blog/BlogIndex';
import type { PostSummary } from '@/components/blog/types';
import { Footer } from '@/components/Footer';
import { SubscribeForm } from '@/components/SubscribeForm';
import { CATEGORIES, formatDate, getAllPosts } from '@/lib/posts';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes on tech, life, Germany and everything in between. Written by Advait Joshi.',
  alternates: { canonical: '/blog', types: { 'application/rss+xml': '/blog/rss.xml' } },
};

export default function BlogPage() {
  const posts: PostSummary[] = getAllPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    dateLabel: formatDate(p.date),
    category: p.category,
    categoryLabel: p.categoryLabel,
    emoji: p.emoji,
    tags: p.tags,
    readMinutes: p.readMinutes,
    image: p.image,
  }));
  return (
    <>
      <BlogIndex posts={posts} categories={CATEGORIES.map((c) => ({ key: c.key, label: c.label }))} />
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

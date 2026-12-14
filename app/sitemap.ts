import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/posts';
import { allProjects } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/blog', '/projects', '/about', '/contact', '/youtube'].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : p === '/blog' ? 0.9 : 0.7,
  }));
  const posts = getAllPosts().map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.date, priority: 0.8 }));
  const projects = allProjects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, ...(p.date ? { lastModified: p.date } : {}), priority: 0.7 }));
  return [...pages, ...posts, ...projects];
}

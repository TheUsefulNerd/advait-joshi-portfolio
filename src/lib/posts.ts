import { parseFrontmatter, fm } from './frontmatter';

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  pinned?: boolean;
  content: string; // raw markdown body
  image?: string; // Optional cover image URL (frontmatter `image:` or first image in the body)
}

// Import all markdown files eagerly and as raw strings
const modules = import.meta.glob('/content/posts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const posts: Post[] = Object.values(modules).map((fileContent) => {
  const { data, content } = parseFrontmatter(fileContent as string);
  return {
    slug: fm.str(data.slug) ?? '',
    title: fm.str(data.title) ?? '',
    description: fm.str(data.description) ?? '',
    date: fm.str(data.date) ?? '',
    tags: fm.list(data.tags),
    pinned: fm.bool(data.pinned),
    image: fm.str(data.image) || content.match(/!\[.*?\]\((.*?)\)/)?.[1],
    content,
  };
});

// Sort by date descending
export const allPosts = posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

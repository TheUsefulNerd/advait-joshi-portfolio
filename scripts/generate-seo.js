// Runs after `vite build`. Writes:
//   dist/index.html                  (default meta tags with absolute URLs)
//   dist/blog/<slug>/index.html      (one per post, for link previews)
//   dist/projects/<slug>/index.html  (one per published project)
//   dist/sitemap.xml
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// ── Site URL: read from the shared constant in src/lib/site.ts ──────────────
const siteSource = fs.readFileSync(path.resolve('src/lib/site.ts'), 'utf-8');
const siteMatch = siteSource.match(/export const SITE_URL\s*=\s*['"]([^'"]+)['"]/);
if (!siteMatch) {
  console.error('Error: could not read SITE_URL from src/lib/site.ts');
  process.exit(1);
}
const SITE_URL = siteMatch[1].replace(/\/+$/, '');
const DEFAULT_IMAGE = '/og-image.png';
const SITE_TITLE = 'Advait Joshi | Portfolio & Blog';
const SITE_DESCRIPTION =
  'Portfolio and blog of Advait Joshi, showcasing work in AI, Machine Learning, and Agentic Systems.';

// ── Paths ───────────────────────────────────────────────────────────────────
const POSTS_DIR = path.resolve('content/posts');
const PROJECTS_DIR = path.resolve('content/projects');
const DIST_DIR = path.resolve('dist');
const DIST_INDEX = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(DIST_INDEX)) {
  console.error('Error: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(DIST_INDEX, 'utf-8');

// ── Helpers ─────────────────────────────────────────────────────────────────
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function absoluteUrl(pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const p = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return encodeURI(`${SITE_URL}${p}`);
}

function toIsoDate(value) {
  if (!value) return undefined;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

function readMarkdownDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md') && !file.startsWith('_'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf-8'));
      return { file, data, content };
    });
}

// Remove existing title/description/og/twitter/canonical tags, then inject a fresh block.
function renderPage({ title, description, url, image, type }) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
  ];

  const stripped = templateHtml
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\s+name="description"[^>]*>/gi, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/\s*<meta\s+(?:property|name)="(?:og|twitter):[^"]*"[^>]*>/gi, '');

  // Function replacement so "$" in content is never treated as a pattern
  return stripped.replace(/<\/head>/i, () => `    ${tags.join('\n    ')}\n  </head>`);
}

function writePage(routePath, html) {
  const targetDir = path.join(DIST_DIR, ...routePath.split('/').filter(Boolean));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
  console.log(`✓ Pre-rendered: ${routePath}`);
}

const sitemapEntries = [];
const addToSitemap = (routePath, lastmod) => sitemapEntries.push({ loc: absoluteUrl(routePath), lastmod });

// ── Home / SPA fallback: absolute default tags ──────────────────────────────
fs.writeFileSync(
  DIST_INDEX,
  renderPage({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: absoluteUrl(DEFAULT_IMAGE),
    type: 'website',
  })
);

['/', '/portfolio/about', '/portfolio/experience', '/portfolio/skills', '/blog', '/projects'].forEach((p) =>
  addToSitemap(p)
);

// ── Blog posts ──────────────────────────────────────────────────────────────
const posts = readMarkdownDir(POSTS_DIR);
console.log(`Generating SEO pre-rendered pages for ${posts.length} posts...`);

posts.forEach(({ file, data, content }) => {
  const slug = data.slug;
  if (!slug) {
    console.warn(`Warning: ${file} is missing a slug. Skipping.`);
    return;
  }

  // Frontmatter `image:`, else the first image in the body, else the default
  const image = data.image || content.match(/!\[.*?\]\((.*?)\)/)?.[1] || DEFAULT_IMAGE;
  const route = `/blog/${slug}`;

  writePage(
    route,
    renderPage({
      title: `${data.title} | Advait Joshi`,
      description: data.description ?? '',
      url: absoluteUrl(route),
      image: absoluteUrl(image),
      type: 'article',
    })
  );
  addToSitemap(route, toIsoDate(data.date));
});

// ── Projects ────────────────────────────────────────────────────────────────
const projects = readMarkdownDir(PROJECTS_DIR).filter(({ data }) => data.draft !== true);
console.log(`Generating SEO pre-rendered pages for ${projects.length} projects...`);

projects.forEach(({ file, data }) => {
  const slug = data.slug;
  if (!slug) {
    console.warn(`Warning: ${file} is missing a slug. Skipping.`);
    return;
  }
  const route = `/projects/${slug}`;

  writePage(
    route,
    renderPage({
      title: `${data.title} | Advait Joshi`,
      description: data.tagline ?? '',
      url: absoluteUrl(route),
      image: absoluteUrl(data.cover || DEFAULT_IMAGE),
      type: 'article',
    })
  );
  addToSitemap(route, toIsoDate(data.date));
});

// ── Sitemap ─────────────────────────────────────────────────────────────────
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.map(
    ({ loc, lastmod }) =>
      `  <url><loc>${escapeHtml(loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
  ),
  '</urlset>',
  '',
].join('\n');
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap);
console.log(`✓ Wrote sitemap.xml (${sitemapEntries.length} URLs)`);

// Keep the Sitemap line in robots.txt in sync with SITE_URL
const robotsPath = path.join(DIST_DIR, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf-8').replace(/^Sitemap:.*$/gim, '').trimEnd();
  fs.writeFileSync(robotsPath, `${robots}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}

console.log('SEO pre-rendering complete!');

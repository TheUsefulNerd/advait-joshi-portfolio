import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import { ArrowLeft, ExternalLink, Github, PlayCircle, Moon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { ProjectStatusBadge } from '@/components/projects/ProjectStatusBadge';
import { getProject, getVideoEmbed } from '@/lib/projects';

function DemoVideo({ url, title }: { url: string; title: string }) {
  const embed = getVideoEmbed(url);

  if (embed.kind === 'link') {
    return (
      <a
        href={embed.src}
        target="_blank"
        rel="noopener noreferrer"
        className="flex aspect-video w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-foreground-muted hover:text-foreground hover:bg-card-hover transition-colors"
      >
        <PlayCircle className="w-6 h-6" /> Open the demo video
      </a>
    );
  }

  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-border bg-black shadow-lg">
      {embed.kind === 'file' ? (
        <video src={embed.src} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full">
          <a href={embed.src}>Download the demo video</a>
        </video>
      ) : (
        <iframe
          src={embed.src}
          title={`${title} demo video`}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      )}
    </div>
  );
}

const ProjectDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = getProject(slug);

  if (!project) {
    return (
      <div className="min-h-screen pt-24 px-4">
        <SEO title="Project not found" url={`/projects/${slug ?? ''}`} />
        <div className="max-w-2xl mx-auto py-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Project Not Found</h1>
          <p className="text-foreground-muted mb-8 text-lg">
            The project you're looking for doesn't exist or has been moved.
          </p>
          <Link to="/projects" className="inline-flex items-center gap-2 text-purple font-medium hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to all projects
          </Link>
        </div>
      </div>
    );
  }

  const scrollToVideo = () =>
    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <SEO
        title={project.title}
        description={project.tagline}
        type="article"
        image={project.cover}
        url={`/projects/${project.slug}`}
      />
      <div className="min-h-screen pt-24 px-4">
        <div className="max-w-4xl mx-auto pb-16">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-foreground-muted hover:text-foreground font-medium text-sm transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> All projects
          </Link>

          {/* Header */}
          <header className="mb-10">
            <ProjectStatusBadge status={project.status} className="mb-4" />
            <h1 className="text-4xl sm:text-5xl font-bold leading-[1.15] mb-4 tracking-tight">{project.title}</h1>
            {project.tagline && (
              <p className="text-xl sm:text-2xl text-foreground-muted leading-relaxed font-light mb-6">
                {project.tagline}
              </p>
            )}

            {project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs bg-background/30 border-border font-medium">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Actions */}
            {(project.liveUrl || project.videoUrl || project.githubUrl) && (
              <div className="flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-gradient-to-r from-purple to-blue hover:from-purple-dark hover:to-blue-dark text-white">
                      <ExternalLink className="w-4 h-4 mr-2" /> Try it live
                    </Button>
                  </a>
                )}
                {project.videoUrl && (
                  <Button variant="outline" className="hover:bg-card-hover" onClick={scrollToVideo}>
                    <PlayCircle className="w-4 h-4 mr-2" /> Watch the demo
                  </Button>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="hover:bg-card-hover">
                      <Github className="w-4 h-4 mr-2" /> Source code
                    </Button>
                  </a>
                )}
              </div>
            )}

            {project.sleeps && project.liveUrl && (
              <p className="mt-4 flex items-start gap-2 text-sm text-foreground-muted">
                <Moon className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
                Hosted on a free tier that sleeps when idle, so the first load can take up to a minute.
              </p>
            )}
          </header>

          {/* Demo video */}
          {project.videoUrl && (
            <section id="demo" className="mb-12 scroll-mt-24" aria-label="Demo video">
              <DemoVideo url={project.videoUrl} title={project.title} />
            </section>
          )}

          {/* Case study */}
          <article
            className={[
              'prose prose-lg dark:prose-invert max-w-none',
              'prose-headings:font-semibold prose-a:text-purple prose-a:underline-offset-4',
              'prose-code:before:content-none prose-code:after:content-none prose-code:font-normal',
              'prose-code:bg-secondary prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded',
              'prose-pre:bg-background-secondary prose-pre:text-foreground prose-pre:border prose-pre:border-border',
              '[&_pre_code]:bg-transparent [&_pre_code]:p-0',
              'prose-blockquote:border-l-purple prose-blockquote:text-foreground-muted',
              'prose-img:rounded-lg prose-th:text-left',
            ].join(' ')}
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeSlug]}
              components={{
                a: ({ href, children, node: _node, ...props }) => {
                  const isExternal = href?.startsWith('http://') || href?.startsWith('https://');
                  return (
                    <a href={href} {...props} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {children}
                    </a>
                  );
                },
                table: ({ node: _node, ...props }) => (
                  // Wide tables scroll horizontally instead of squashing on small screens
                  <div className="w-full overflow-x-auto my-8">
                    <table {...props} className="my-0 w-full min-w-[640px]" />
                  </div>
                ),
                img: ({ node: _node, alt, ...props }) => (
                  <img {...props} alt={alt ?? ''} loading="lazy" className="rounded-lg border border-border" />
                ),
              }}
            >
              {project.content}
            </ReactMarkdown>
          </article>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default ProjectDetail;

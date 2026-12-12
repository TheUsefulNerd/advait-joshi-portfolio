import { Link } from 'react-router-dom';
import { Globe, PlayCircle, Github } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/lib/projects';
import { ProjectStatusBadge } from './ProjectStatusBadge';

function initials(title: string) {
  return title
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2);
}

export function ProjectCard({ project }: { project: Project }) {
  const indicators = [
    project.liveUrl && { icon: Globe, label: 'Live app' },
    project.videoUrl && { icon: PlayCircle, label: 'Demo video' },
    project.githubUrl && { icon: Github, label: 'Code' },
  ].filter(Boolean) as { icon: typeof Globe; label: string }[];

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group block h-full rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="h-full flex flex-col overflow-hidden bg-gradient-to-br from-purple/10 to-purple/0 border-border hover:border-purple/50 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
        {/* Cover */}
        <div className="aspect-video relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-background-secondary to-background-tertiary">
          {project.cover ? (
            <img
              src={project.cover}
              alt=""
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="text-5xl font-bold text-foreground-muted opacity-50 font-poppins">
              {initials(project.title)}
            </div>
          )}
          <div className="absolute top-3 left-3 rounded-full bg-background/90 shadow-sm">
            <ProjectStatusBadge status={project.status} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-6 space-y-3">
          <h3 className="text-xl font-semibold text-foreground leading-tight group-hover:text-purple transition-colors">
            {project.title}
          </h3>

          {project.tagline && (
            <p className="text-foreground-muted text-sm leading-relaxed line-clamp-3">{project.tagline}</p>
          )}

          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {project.tags.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs bg-background/30 border-border font-medium">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {indicators.length > 0 && (
            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs text-foreground-muted">
              {indicators.map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}

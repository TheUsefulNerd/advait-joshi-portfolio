import { Badge } from '@/components/ui/badge';
import type { ProjectStatus } from '@/lib/projects';

const statusClasses: Record<ProjectStatus, string> = {
  Live: 'bg-green-600/10 text-green-700 border-green-600/20 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30',
  'Demo video': 'bg-blue-600/10 text-blue-700 border-blue-600/20 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30',
  'In progress': 'bg-yellow-600/10 text-yellow-700 border-yellow-600/20 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/30',
  Archived: 'bg-secondary text-foreground-muted border-border',
};

export function ProjectStatusBadge({ status, className = '' }: { status: ProjectStatus; className?: string }) {
  return (
    <Badge variant="outline" className={`${statusClasses[status]} border text-xs whitespace-nowrap ${className}`}>
      {status}
    </Badge>
  );
}

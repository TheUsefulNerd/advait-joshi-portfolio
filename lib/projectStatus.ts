/** Chip class + label for each project status. Shared by server and client components. */
export const STATUS_CHIP: Record<string, [string, string]> = {
  Live: ['ch-live', '● LIVE'],
  'Demo video': ['ch-vid', '▶ DEMO VIDEO'],
  Completed: ['ch-done', '✓ COMPLETED'],
  'In progress': ['ch-prog', 'IN PROGRESS'],
  Archived: ['ch-want', 'ARCHIVED'],
};

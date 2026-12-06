export const DEFAULT_PROJECT = 'item7-mobile';
export const PROJECT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface Project {
  slug: string;
  name: string;
}

export function projectUrl(path: string, project: string): string {
  if (project === DEFAULT_PROJECT) return path;
  if (path.startsWith('/api/')) return `/api/p/${encodeURIComponent(project)}/${path.slice(5)}`;
  return `${path}${path.includes('?') ? '&' : '?'}project=${encodeURIComponent(project)}`;
}

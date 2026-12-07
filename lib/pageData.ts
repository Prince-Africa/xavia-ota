import { projectUrl } from './projects';

export const runtimesUrl = (project: string, search = '', page = 1) =>
  projectUrl(`/api/runtimes?${new URLSearchParams({ search, page: String(page) })}`, project);

export const dashboardUrls = (project: string) => [
  projectUrl('/api/tracking/summary', project),
  projectUrl('/api/tracking/monthly', project),
  projectUrl('/api/releases', project),
];

/** The API requests a page makes on first render, so they can be loaded before navigating. */
export function pageDataUrls(page: string, project: string): string[] {
  return page === '/dashboard' ? dashboardUrls(project) : [runtimesUrl(project)];
}

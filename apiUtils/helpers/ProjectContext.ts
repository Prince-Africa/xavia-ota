import { AsyncLocalStorage } from 'async_hooks';
import { DEFAULT_PROJECT, PROJECT_SLUG } from '../../lib/projects';

export const projectScope = new AsyncLocalStorage<string>();
export const currentProject = () => projectScope.getStore() ?? DEFAULT_PROJECT;

export function projectSchema(slug: string): string {
  if (slug === DEFAULT_PROJECT || slug.length > 48 || !PROJECT_SLUG.test(slug)) {
    throw new Error('Invalid project schema');
  }
  return `"ota_${slug}"`;
}

// Leave legacy queries untouched. An older server only sees the original Item7 tables.
export function projectTable(table: string): string {
  const project = currentProject();
  return project === DEFAULT_PROJECT ? table : `${projectSchema(project)}.${table}`;
}

export function archivesRoot(): string {
  const project = currentProject();
  return project === DEFAULT_PROJECT ? 'updates' : `projects/${project}/updates`;
}

export function publicationLock(runtime: string): string {
  const project = currentProject();
  return project === DEFAULT_PROJECT ? runtime : JSON.stringify([project, runtime]);
}

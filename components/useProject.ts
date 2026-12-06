import { useRouter } from 'next/router';
import { DEFAULT_PROJECT } from '../lib/projects';

export function useProject() {
  const { project } = useRouter().query;
  return project === undefined ? DEFAULT_PROJECT : String(project);
}

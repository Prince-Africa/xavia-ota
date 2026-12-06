import { projectScope } from './ProjectContext';
import type { NextApiHandler, NextApiRequest, NextApiResponse } from 'next';
import { DEFAULT_PROJECT, PROJECT_SLUG } from '../../lib/projects';
import { DatabaseFactory } from '../database/DatabaseFactory';

export function withProject(handler: NextApiHandler) {
  return async (req: NextApiRequest, res: NextApiResponse): Promise<void> => {
    const slug = req.query?.project ?? DEFAULT_PROJECT;
    if (typeof slug !== 'string' || slug.length > 48 || !PROJECT_SLUG.test(slug)) {
      res.status(400).json({ error: 'Invalid project slug' });
      return;
    }
    if (slug === DEFAULT_PROJECT) {
      await handler(req, res);
      return;
    }
    if (!(await DatabaseFactory.getDatabase().projectExists(slug))) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    await projectScope.run(slug, () => handler(req, res));
  };
}

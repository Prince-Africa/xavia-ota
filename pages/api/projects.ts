import type { NextApiRequest, NextApiResponse } from 'next';
import { DatabaseFactory } from '../../apiUtils/database/DatabaseFactory';
import { hasAdminSession } from '../../apiUtils/helpers/AdminSession';
import { PROJECT_SLUG } from '../../lib/projects';

export default async function projects(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (!hasAdminSession(req)) return res.status(401).json({ error: 'Sign in to manage projects' });
  const db = DatabaseFactory.getDatabase();
  if (req.method === 'GET') return res.json({ projects: await db.listProjects() });
  if (req.method !== 'POST') return res.status(405).end();
  const { name, slug } = req.body ?? {};
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof slug !== 'string' ||
    slug.length > 48 ||
    !PROJECT_SLUG.test(slug)
  ) {
    return res
      .status(400)
      .json({ error: 'Enter a name and a lowercase slug with letters, digits, or hyphens.' });
  }
  const project = await db.createProject(slug, name.trim());
  if (!project) return res.status(409).json({ error: 'That project slug is already in use.' });
  return res.status(201).json(project);
}

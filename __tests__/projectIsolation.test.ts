import { createMocks } from 'node-mocks-http';
import { DatabaseFactory } from '../apiUtils/database/DatabaseFactory';
import {
  archivesRoot,
  currentProject,
  projectTable,
  publicationLock,
} from '../apiUtils/helpers/ProjectContext';
import { withProject } from '../apiUtils/helpers/ProjectScope';
import { projectUrl } from '../lib/projects';

jest.mock('../apiUtils/database/DatabaseFactory');

describe('project isolation', () => {
  const exists = jest.fn(async (slug: string) => slug === 'kiti-drama');
  beforeEach(() => {
    jest.clearAllMocks();
    (DatabaseFactory.getDatabase as jest.Mock).mockReturnValue({ projectExists: exists });
  });

  async function observe(project?: string) {
    const { req, res } = createMocks({ method: 'GET', query: project ? { project } : {} });
    await withProject(async (_req, response) => {
      await new Promise((resolve) => setImmediate(resolve));
      response.json({
        table: projectTable('releases'),
        archives: archivesRoot(),
        lock: publicationLock('1.2.1'),
        asset: projectUrl('/api/assets?platform=android', currentProject()),
      });
    })(req, res);
    return { status: res._getStatusCode(), body: JSON.parse(res._getData()) };
  }

  it('preserves legacy paths and locks while a second app uses the same runtime', async () => {
    const [legacy, other] = await Promise.all([observe(), observe('kiti-drama')]);
    expect(exists).toHaveBeenCalledTimes(1);
    expect(legacy.body).toEqual({
      table: 'releases',
      archives: 'updates',
      lock: '1.2.1',
      asset: '/api/assets?platform=android',
    });
    expect(other.body).toEqual({
      table: '"ota_kiti-drama".releases',
      archives: 'projects/kiti-drama/updates',
      lock: JSON.stringify(['kiti-drama', '1.2.1']),
      asset: '/api/p/kiti-drama/assets?platform=android',
    });
  });

  it('fails closed for an unknown or invalid project', async () => {
    expect((await observe('unknown')).status).toBe(404);
    expect((await observe('../invalid')).status).toBe(400);
    expect(exists).toHaveBeenCalledTimes(1);
  });
});

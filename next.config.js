module.exports = {
  async rewrites() {
    const endpoints = [
      'manifest', 'assets', 'upload', 'rollback', 'releases', 'releases/:releaseId/metrics',
      'runtimes', 'runtimes/:runtimeVersion', 'tracking/:metric',
    ];
    return endpoints.map((endpoint) => ({
      source: `/api/p/:project/${endpoint}`,
      destination: `/api/${endpoint}?project=:project`,
    }));
  },
  output: 'standalone',
};

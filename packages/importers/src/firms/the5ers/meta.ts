import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://api.the5ers.com';

export const the5ersMeta: FirmMeta = {
  slug: 'the5ers',
  name: 'The5ers',
  categories: ['cfd'],
  stage: 'beta',
  phaseLinks: 'none',
  importerVersion: 1,
  dashboardUrl: 'https://hub.the5ers.com',
  matches: ['https://hub.the5ers.com/*'],
  session: { kind: 'observed-header', apiOrigin: API, header: 'authorization', withCredentials: true },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

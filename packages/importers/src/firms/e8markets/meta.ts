import type { FirmMeta } from '../../contract/firm-meta';

const API_ORIGIN = 'https://api.e8markets.com';
export const GRAPHQL = `${API_ORIGIN}/graphql/front`;

export const e8marketsMeta: FirmMeta = {
  slug: 'e8markets',
  name: 'E8 Markets',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: 'https://e8x.e8markets.com',
  matches: ['https://e8x.e8markets.com/*'],
  session: { kind: 'observed-header', apiOrigin: API_ORIGIN, header: 'authorization' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

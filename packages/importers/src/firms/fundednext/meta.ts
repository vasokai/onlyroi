import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://api.fundednext.com';

export const fundednextMeta: FirmMeta = {
  slug: 'fundednext',
  name: 'FundedNext',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: 'https://app.fundednext.com',
  matches: ['https://app.fundednext.com/*'],
  session: { kind: 'observed-header', apiOrigin: API, header: 'authorization' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

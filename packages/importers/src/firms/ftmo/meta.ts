import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://gw2.ftmo.com';

export const ftmoMeta: FirmMeta = {
  slug: 'ftmo',
  name: 'FTMO',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: 'https://trader.ftmo.com/accounts-overview',
  matches: ['https://trader.ftmo.com/*'],
  session: { kind: 'observed-header', apiOrigin: API, header: 'authorization' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

import type { FirmMeta } from '../../contract/firm-meta';

export const tradeifyMeta: FirmMeta = {
  slug: 'tradeify',
  name: 'Tradeify',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: 'https://app.tradeifyfx.co',
  matches: ['https://app.tradeifyfx.co/*'],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

export const API = 'https://api.app.tradeifyfx.co';
export const ACCOUNT_LIST = { path: '/v1/accounts-list' };

import type { FirmMeta } from '../../contract/firm-meta';

export const blueguardianMeta: FirmMeta = {
  slug: 'blueguardian',
  name: 'Blue Guardian',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: 'https://trader.blueguardian.com',
  matches: ['https://trader.blueguardian.com/*'],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

export const API = 'https://api.trader.blueguardian.com';

// What the Accounts page itself sends, seen 7 Dec 2026; this firm's page never asked for `/v1/accounts-list`.
export const ACCOUNT_LIST = { path: '/v1/accounts', query: { status: 'All', planCategory: 'All' } };

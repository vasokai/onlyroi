import type { FirmMeta } from '../../contract/firm-meta';

export const ORIGIN = 'https://dashboard.fundedtradermarkets.com';

export const fundedTraderMarketsMeta: FirmMeta = {
  slug: 'fundedtradermarkets',
  name: 'Funded Trader Markets',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'matched',
  importerVersion: 1,
  dashboardUrl: ORIGIN,
  matches: [`${ORIGIN}/*`],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

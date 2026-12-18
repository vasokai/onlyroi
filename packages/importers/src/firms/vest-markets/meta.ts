import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://api-gateway.hz.vestmarkets.com';

export const vestMarketsMeta: FirmMeta = {
  slug: 'vest-markets',
  name: 'Vest Markets',
  categories: ['perps'],
  stage: 'verified',
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: 'https://next.vestmarkets.com/portfolio',
  matches: ['https://next.vestmarkets.com/*'],
  session: {
    kind: 'observed-header',
    apiOrigin: API,
    header: 'authorization',
    withCredentials: true,
    // The page also sends tokens tied to one trading account; those get 404 and 403 from the history and payouts.
    prefer: { jwtWithoutClaim: 'accountType' },
  },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

export const FIRM = vestMarketsMeta.slug;

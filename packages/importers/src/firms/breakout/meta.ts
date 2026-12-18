import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://btg-prod-api.breakoutprop.com';
// Where the trading terminal reads trades from; it answers the dashboard's own session.
export const TRADE_API = 'https://iapi.breakoutprop.com/api/internal';

export const breakoutMeta: FirmMeta = {
  slug: 'breakout',
  name: 'Breakout',
  categories: ['perps'],
  stage: 'verified',
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: 'https://portal.breakoutprop.com/app/dashboard',
  matches: ['https://portal.breakoutprop.com/*'],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

export const FIRM = breakoutMeta.slug;

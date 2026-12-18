import type { FirmMeta } from '../../contract/firm-meta';

export const myfundedperpsMeta: FirmMeta = {
  slug: 'myfundedperps',
  name: 'MyFundedPerps',
  categories: ['perps'],
  stage: 'verified',
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: 'https://myfundedperpetuals.com/dashboard',
  matches: ['https://myfundedperpetuals.com/*'],
  session: { kind: 'convex', tokenUrl: '/api/auth/convex/token' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

export const QUERIES = {
  accounts: 'challengeAccounts:listMyAccountBalances',
  account: 'dashboard:getDashboardCore',
  trades: 'journal:listTradesPage',
  payouts: 'payouts:getPayoutContext',
  purchases: 'payments:listMyPurchases',
} as const;

import type { FirmMeta } from '../../contract/firm-meta';

export const ORIGIN = 'https://dash-v2.maventrading.com';

export const mavenMeta: FirmMeta = {
  slug: 'maven',
  name: 'Maven Trading',
  categories: ['cfd'],
  stage: 'verified',
  // A challenge lists its accounts, one per phase reached, and each names the account that replaced it.
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: ORIGIN,
  matches: [`${ORIGIN}/*`],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 1000, concurrency: 1 },
};

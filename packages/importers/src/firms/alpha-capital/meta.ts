import type { FirmMeta } from '../../contract/firm-meta';

export const API = 'https://backend.alphacapitalgroup.uk';

export const alphaCapitalMeta: FirmMeta = {
  slug: 'alpha-capital',
  name: 'Alpha Capital',
  categories: ['cfd'],
  stage: 'verified',
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: 'https://app.alphacapitalgroup.uk',
  matches: ['https://app.alphacapitalgroup.uk/*'],
  session: { kind: 'stored-bearer', apiOrigin: API, storageKey: 'persist:auth', field: 'token' },
  // One request at a time, three seconds apart: their backend limits how often one address may ask.
  pace: { minIntervalMs: 3000, concurrency: 1, maxAttempts: 1 },
};

export const FIRM = alphaCapitalMeta.slug;

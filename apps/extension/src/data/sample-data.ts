import { FIRM_LOGOS } from '@onlyroi/assets';
import { SAMPLE_DATASET, SAMPLE_PROFILE, type DashboardData } from '@onlyroi/dashboard';
import { FIRM_METAS } from '@onlyroi/importers/firms';

/** A made-up trader's results in place of the user's own, for the pictures the stores show. */
export function sampleData(): DashboardData {
  const synced = new Set(SAMPLE_DATASET.challenges.map((challenge) => challenge.firm));
  const latest =
    SAMPLE_DATASET.payouts
      .map((payout) => payout.requestedAt ?? '')
      .sort()
      .at(-1) ?? null;
  return {
    dataset: SAMPLE_DATASET,
    profile: SAMPLE_PROFILE,
    brokenFirms: [],
    firms: FIRM_METAS.map((meta) => ({
      slug: meta.slug,
      name: meta.name,
      dashboardUrl: meta.dashboardUrl,
      logoUrl: FIRM_LOGOS[meta.slug],
      syncState: synced.has(meta.slug) ? 'success' : 'never',
      lastSyncedAt: synced.has(meta.slug) ? latest : null,
      categories: meta.categories,
      phaseLinks: meta.phaseLinks,
      syncing: false,
    })),
  };
}

import type { Dataset } from '@onlyroi/core';

/** True for an account, or a filter, with no results in it at all. */
export const nothingSynced = (dataset: Dataset) =>
  dataset.challenges.length + dataset.accounts.length + dataset.payouts.length + dataset.trades.length === 0;

import type { Dataset } from '../model';

export interface DatasetFilter {
  firms?: readonly string[];
  from?: string;
  to?: string;
}

function matcher(filter: DatasetFilter) {
  const firms = filter.firms?.length ? new Set(filter.firms) : null;
  const dated = Boolean(filter.from || filter.to);
  return (firm: string, date: string | null): boolean => {
    if (firms && !firms.has(firm)) return false;
    if (!dated) return true;
    if (date === null) return false;
    if (filter.from && date < filter.from) return false;
    return !(filter.to && date > filter.to);
  };
}

export function filterDataset(dataset: Dataset, filter: DatasetFilter): Dataset {
  const matches = matcher(filter);
  return {
    challenges: dataset.challenges.filter((row) => matches(row.firm, row.purchasedAt)),
    accounts: dataset.accounts.filter((row) => matches(row.firm, row.startedAt)),
    payouts: dataset.payouts.filter((row) => matches(row.firm, row.requestedAt)),
    trades: dataset.trades.filter((row) => matches(row.firm, row.closedAt)),
  };
}

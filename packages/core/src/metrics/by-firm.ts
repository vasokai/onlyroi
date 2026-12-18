import type { Dataset } from '../model';
import { filterDataset } from './filter';
import { computeFunnel, type Funnel } from './funnel';
import { computeOverview, type Overview } from './overview';

export interface FirmSummary {
  firm: string;
  overview: Overview;
  funnel: Funnel;
  tradeCount: number;
}

export function firmsIn(dataset: Dataset): string[] {
  const firms = new Set<string>();
  for (const rows of [dataset.challenges, dataset.accounts, dataset.payouts, dataset.trades]) {
    for (const row of rows) firms.add(row.firm);
  }
  return [...firms].sort();
}

export function computeByFirm(dataset: Dataset): FirmSummary[] {
  return firmsIn(dataset).map((firm) => {
    const own = filterDataset(dataset, { firms: [firm] });
    return { firm, overview: computeOverview(own), funnel: computeFunnel(own), tradeCount: own.trades.length };
  });
}

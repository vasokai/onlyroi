import type { Account, Dataset } from '../model';
import { ratio } from '../util/money';
import { computeFunnel } from './funnel';

export interface PassRates {
  /** Share of decided phase-one accounts that passed; null when none is decided yet. */
  phase1: number | null;
  phase2: number | null;
  /** Share of decided challenges that reached a funded account. */
  overall: number | null;
}

function overallRate(dataset: Dataset): number | null {
  const byId = new Map(dataset.accounts.map((account) => [account.id, account]));
  let funded = 0;
  let decided = 0;
  for (const challenge of dataset.challenges) {
    const accounts = challenge.accountIds.flatMap((id) => byId.get(id) ?? []);
    const last: Account | undefined = accounts.at(-1);
    if (!last) continue;
    if (accounts.some((account) => account.phase === 'funded')) {
      funded += 1;
      decided += 1;
    } else if (last.status === 'failed') {
      decided += 1;
    }
  }
  return ratio(funded, decided);
}

export function computePassRates(dataset: Dataset): PassRates {
  const { phases } = computeFunnel(dataset);
  const rate = (phase: Account['phase']) => phases.find((row) => row.phase === phase)?.passRate ?? null;
  return { phase1: rate('phase1'), phase2: rate('phase2'), overall: overallRate(dataset) };
}

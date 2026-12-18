import { PHASES, type Account, type Dataset, type Phase } from '../model';
import { ratio } from '../util/money';

// Firms word it differently ("Inactivity", "inactive for 30 days"), so the reason is matched loosely.
const INACTIVITY = /inactiv/i;

export interface PhaseFunnel {
  phase: Phase;
  total: number;
  active: number;
  passed: number;
  failed: number;
  passRate: number | null;
}

export interface Funnel {
  phases: PhaseFunnel[];
  fundedPaidCount: number;
  fundedCount: number;
  fundedActiveCount: number;
  /** Funded accounts reached for every challenge bought. */
  toFundedRate: number | null;
  inactivityCount: number;
}

function phaseFunnel(phase: Phase, accounts: readonly Account[]): PhaseFunnel {
  const count = (status: Account['status']) => accounts.filter((account) => account.status === status).length;
  const passed = count('passed');
  const failed = count('failed');
  return {
    phase,
    total: accounts.length,
    active: count('active'),
    passed,
    failed,
    passRate: ratio(passed, passed + failed),
  };
}

export function computeFunnel(dataset: Dataset): Funnel {
  const paidAccounts = new Set(
    dataset.payouts.filter((payout) => payout.status === 'approved').map((payout) => payout.accountId),
  );
  const funded = dataset.accounts.filter((account) => account.phase === 'funded');
  return {
    phases: PHASES.map((phase) =>
      phaseFunnel(
        phase,
        dataset.accounts.filter((account) => account.phase === phase),
      ),
    ).filter((row) => row.total > 0),
    fundedPaidCount: funded.filter((account) => paidAccounts.has(account.id)).length,
    fundedCount: funded.length,
    fundedActiveCount: funded.filter((account) => account.status === 'active').length,
    toFundedRate: ratio(funded.length, dataset.challenges.length),
    inactivityCount: dataset.accounts.filter((account) => INACTIVITY.test(account.failReason ?? '')).length,
  };
}

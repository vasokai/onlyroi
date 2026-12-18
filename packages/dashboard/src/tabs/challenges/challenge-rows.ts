import {
  payoutValue,
  PHASES,
  ratio,
  roundMoney,
  type Account,
  type AccountStatus,
  type Challenge,
  type Dataset,
  type Phase,
} from '@onlyroi/core';

/** One account of a challenge, with what it paid. */
export interface ChallengeStep {
  account: Account;
  paidOut: number;
}

export interface ChallengeRow {
  challenge: Challenge;
  steps: ChallengeStep[];
  /** The last phase any of its accounts got to. */
  furthest: Phase | null;
  /** One of its accounts is still being traded. */
  active: boolean;
  /** How far it got, for sorting: a later phase first, and within one phase the better ending. */
  progress: number | null;
  paidOut: number;
  net: number | null;
  roi: number | null;
}

const ENDINGS: Record<AccountStatus, number> = { failed: 0, active: 1, passed: 2 };

function furthestStep(steps: readonly ChallengeStep[]): ChallengeStep | undefined {
  const phase = PHASES.findLast((candidate) => steps.some((step) => step.account.phase === candidate));
  return steps.findLast((step) => step.account.phase === phase);
}

export function buildChallengeRows(dataset: Dataset): ChallengeRow[] {
  const accounts = new Map(dataset.accounts.map((account) => [account.id, account]));
  const paidByAccount = new Map<string, number>();
  for (const payout of dataset.payouts) {
    if (payout.status !== 'approved' || !payout.accountId) continue;
    paidByAccount.set(payout.accountId, (paidByAccount.get(payout.accountId) ?? 0) + payoutValue(payout));
  }
  return dataset.challenges
    .map((challenge) => {
      const steps = challenge.accountIds.flatMap((id) => {
        const account = accounts.get(id);
        return account ? [{ account, paidOut: roundMoney(paidByAccount.get(id) ?? 0) }] : [];
      });
      const last = furthestStep(steps);
      const paidOut = roundMoney(challenge.accountIds.reduce((total, id) => total + (paidByAccount.get(id) ?? 0), 0));
      const net = challenge.fee === null ? null : roundMoney(paidOut - challenge.fee);
      return {
        challenge,
        steps,
        furthest: last?.account.phase ?? null,
        active: steps.some((step) => step.account.status === 'active'),
        progress: last ? PHASES.indexOf(last.account.phase) * 3 + ENDINGS[last.account.status] : null,
        paidOut,
        net,
        roi: net === null || challenge.fee === null ? null : ratio(net, challenge.fee),
      };
    })
    .sort((a, b) => (b.challenge.purchasedAt ?? '').localeCompare(a.challenge.purchasedAt ?? ''));
}

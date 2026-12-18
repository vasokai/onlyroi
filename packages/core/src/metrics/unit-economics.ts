import type { Dataset } from '../model';
import { ratio, roundMoney, sumMoney } from '../util/money';
import { DAY_MS } from '../util/time';
import { payoutValue } from './payout-value';

const PERIOD_DAYS = 30;

export interface UnitEconomics {
  averageFee: number | null;
  payoutPerChallenge: number | null;
  netPerChallenge: number | null;
  costPerFunded: number | null;
  payoutPerFunded: number | null;
  averagePayout: number | null;
  largestPayout: number | null;
  /** Days since the first purchase. */
  daysTracked: number | null;
  netPer30Days: number | null;
  challengesPerPayout: number | null;
}

const money = (value: number | null) => (value === null ? null : roundMoney(value));

export function computeUnitEconomics(dataset: Dataset, now: Date): UnitEconomics {
  const fees = dataset.challenges.flatMap((challenge) => challenge.fee ?? []);
  const feesPaid = sumMoney(fees);
  const received = dataset.payouts.filter((payout) => payout.status === 'approved').map(payoutValue);
  const payoutsReceived = sumMoney(received);
  const net = payoutsReceived - feesPaid;
  const challengeCount = dataset.challenges.length;
  const fundedCount = dataset.accounts.filter((account) => account.phase === 'funded').length;
  const first = dataset.challenges.flatMap((challenge) => challenge.purchasedAt ?? []).sort()[0];
  const daysTracked = first === undefined ? null : Math.max(1, Math.ceil((now.getTime() - Date.parse(first)) / DAY_MS));
  return {
    averageFee: money(ratio(feesPaid, fees.length)),
    payoutPerChallenge: money(ratio(payoutsReceived, challengeCount)),
    netPerChallenge: money(ratio(net, challengeCount)),
    costPerFunded: money(ratio(feesPaid, fundedCount)),
    payoutPerFunded: money(ratio(payoutsReceived, fundedCount)),
    averagePayout: money(ratio(payoutsReceived, received.length)),
    largestPayout: received.length === 0 ? null : Math.max(...received),
    daysTracked,
    netPer30Days: daysTracked === null ? null : roundMoney((net / daysTracked) * PERIOD_DAYS),
    challengesPerPayout: ratio(challengeCount, received.length),
  };
}

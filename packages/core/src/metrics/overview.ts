import type { Dataset } from '../model';
import { ratio, roundMoney, sumMoney } from '../util/money';
import { payoutValue } from './payout-value';

export interface Overview {
  challengeCount: number;
  feesPaid: number;
  feesUnknownCount: number;
  payoutCount: number;
  payoutsReceived: number;
  payoutsPending: number;
  /** What the firms listed for approved payouts, before the trader's share is taken. */
  payoutsListed: number;
  rejectedCount: number;
  net: number;
  roi: number | null;
  netWithPending: number;
  roiWithPending: number | null;
}

export function computeOverview(dataset: Dataset): Overview {
  const fees = dataset.challenges.flatMap((challenge) => (challenge.fee === null ? [] : [challenge.fee]));
  const approved = dataset.payouts.filter((payout) => payout.status === 'approved');
  const processing = dataset.payouts.filter((payout) => payout.status === 'processing');
  const feesPaid = sumMoney(fees);
  const payoutsReceived = sumMoney(approved.map(payoutValue));
  const payoutsPending = sumMoney(processing.map(payoutValue));
  const net = roundMoney(payoutsReceived - feesPaid);
  const netWithPending = roundMoney(net + payoutsPending);
  return {
    challengeCount: dataset.challenges.length,
    feesPaid,
    feesUnknownCount: dataset.challenges.length - fees.length,
    payoutCount: approved.length,
    payoutsReceived,
    payoutsPending,
    payoutsListed: sumMoney(approved.map((payout) => payout.listedAmount)),
    rejectedCount: dataset.payouts.filter((payout) => payout.status === 'rejected').length,
    net,
    roi: ratio(net, feesPaid),
    netWithPending,
    roiWithPending: ratio(netWithPending, feesPaid),
  };
}

import type { Dataset } from '../model';
import { roundMoney } from '../util/money';
import { payoutValue } from './payout-value';

export interface NetPoint {
  /** When the money moved, as an ISO instant. */
  at: string;
  /** Payouts received minus fees paid, up to and including this moment. */
  net: number;
  /** Challenge fees paid up to and including this moment. */
  fees: number;
}

interface Movement {
  at: string | null;
  amount: number;
}

function movements(dataset: Dataset): Movement[] {
  const fees = dataset.challenges.flatMap((challenge) =>
    challenge.fee === null ? [] : [{ at: challenge.purchasedAt, amount: -challenge.fee }],
  );
  const payouts = dataset.payouts.flatMap((payout) =>
    payout.status === 'approved' ? [{ at: payout.requestedAt, amount: payoutValue(payout) }] : [],
  );
  return [...fees, ...payouts];
}

// A fee is the only movement that takes money away.
const feeOf = (movement: Movement) => Math.max(0, -movement.amount);

/**
 * The running net result: it starts at zero, then has one point per day money moved. Movements with no date
 * are counted on the first dated day, so the last point always equals the overview's net.
 */
export function computeNetCurve(dataset: Dataset): NetPoint[] {
  const all = movements(dataset);
  const dated = all
    .filter((movement): movement is Movement & { at: string } => movement.at !== null)
    .sort((a, b) => a.at.localeCompare(b.at));
  if (dated.length === 0) return [];

  const undated = all.filter((movement) => movement.at === null);
  let net = undated.reduce((sum, movement) => sum + movement.amount, 0);
  let fees = undated.reduce((sum, movement) => sum + feeOf(movement), 0);
  const points: NetPoint[] = [{ at: (dated[0] as Movement & { at: string }).at, net: 0, fees: 0 }];
  for (const movement of dated) {
    net += movement.amount;
    fees += feeOf(movement);
    const point = { at: movement.at, net: roundMoney(net), fees: roundMoney(fees) };
    const last = points.at(-1);
    if (last && points.length > 1 && last.at.slice(0, 10) === movement.at.slice(0, 10))
      Object.assign(last, point, { at: last.at });
    else points.push(point);
  }
  return points;
}

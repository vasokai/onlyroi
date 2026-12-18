import type { Account, Challenge, Dataset, Payout, Phase } from '@onlyroi/core';
import { SAMPLE_PAID, SAMPLE_PURCHASES, type SampleOutcome } from './sample-history';
import { sampleTrades } from './sample-trades';

const FIRST_DAY = Date.UTC(2026, 0, 5, 12);
const DAY_MS = 86_400_000;
// A stage takes a week, and a funded account pays every four.
const STAGE_DAYS = 7;
const PAY_EVERY_DAYS = 28;

/** The day the sample is seen from, so its curve and monthly rates never drift with the calendar. */
export const SAMPLE_DAY = new Date('2026-12-12T10:00:00.000Z');

const at = (days: number) => new Date(FIRST_DAY + days * DAY_MS).toISOString();
// About every two weeks, a few days either side.
const boughtOn = (index: number) => index * 14 + ((index * 5) % 7);

type Stage = readonly [phase: Phase, status: Account['status']];

const STAGES: Record<SampleOutcome, readonly Stage[]> = {
  funded: [
    ['phase1', 'passed'],
    ['phase2', 'passed'],
    ['funded', 'active'],
  ],
  'lost-phase-2': [
    ['phase1', 'passed'],
    ['phase2', 'failed'],
  ],
  'lost-phase-1': [['phase1', 'failed']],
  running: [['phase1', 'active']],
};

const accountId = (index: number, phase: Phase) => `sample-${index}-${phase}`;
// The number the firm would show for the account: a new one for every stage of every challenge.
const accountNumber = (index: number, step: number) => String(40_218_305 + index * 137 + step * 41);

const accounts: Account[] = SAMPLE_PURCHASES.flatMap(([plan, outcome], index) => {
  const stages = STAGES[outcome];
  return stages.map(([phase, status], step) => {
    const next = stages[step + 1];
    const started = boughtOn(index) + step * STAGE_DAYS;
    return {
      id: accountId(index, phase),
      firm: plan.firm,
      externalId: accountNumber(index, step),
      phase,
      status,
      failReason: null,
      startedAt: at(started),
      endedAt: status === 'active' ? null : at(started + STAGE_DAYS - 1),
      size: plan.size,
      balance: null,
      nextAccountId: next ? accountId(index, next[0]) : null,
    };
  });
});

const challenges: Challenge[] = SAMPLE_PURCHASES.map(([plan, outcome], index) => ({
  id: `sample-${index}`,
  firm: plan.firm,
  externalId: `sample-${index}`,
  program: plan.program,
  size: plan.size,
  purchasedAt: at(boughtOn(index)),
  fee: plan.fee,
  feeSource: 'firm',
  accountIds: STAGES[outcome].map(([phase]) => accountId(index, phase)),
}));

const funded = SAMPLE_PURCHASES.flatMap(([plan, outcome], index) => (outcome === 'funded' ? [{ plan, index }] : []));

const payouts: Payout[] = SAMPLE_PAID.map((amount, order) => {
  const { plan, index } = funded[order % funded.length] as (typeof funded)[number];
  const round = Math.floor(order / funded.length) + 1;
  return {
    id: `sample-payout-${order}`,
    firm: plan.firm,
    externalId: `sample-payout-${order}`,
    accountId: accountId(index, 'funded'),
    requestedAt: at(boughtOn(index) + round * PAY_EVERY_DAYS),
    status: 'approved',
    listedAmount: amount,
    traderShare: 1,
  };
});

/** A made-up trader's year at four firms, for showing what the dashboard looks like with results in it. */
export const SAMPLE_DATASET: Dataset = { challenges, accounts, payouts, trades: sampleTrades(accounts) };

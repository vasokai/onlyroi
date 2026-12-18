import { computeFunnel, computeOverview, computeUnitEconomics, datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { SAMPLE_DATASET, SAMPLE_DAY } from './sample-dataset';

describe('the showcase sample', () => {
  it('is a dataset the dashboard accepts', () => {
    expect(datasetSchema.safeParse(SAMPLE_DATASET).success).toBe(true);
  });

  it('adds up to the figures the showcase is meant to show', () => {
    const overview = computeOverview(SAMPLE_DATASET);
    expect(overview.payoutsReceived).toBe(11480.5);
    expect(overview.feesPaid).toBe(2136);
    expect(overview.challengeCount).toBe(24);
    expect(computeUnitEconomics(SAMPLE_DATASET, SAMPLE_DAY).netPer30Days).toBe(822.1);
  });

  it('has a trade history, more of it won than lost, on accounts with their own numbers', () => {
    const { trades, accounts } = SAMPLE_DATASET;
    expect(trades).toHaveLength(127);
    expect(trades.filter((trade) => trade.pnl > 0).length).toBeGreaterThan(trades.length / 2);
    expect(new Set(accounts.map((account) => account.externalId)).size).toBe(accounts.length);
    expect(accounts.every((account) => /^\d+$/.test(account.externalId))).toBe(true);
  });

  it('spreads the year over four firms, each of which paid', () => {
    const paying = new Set(SAMPLE_DATASET.payouts.map((payout) => payout.firm));
    expect([...paying].sort()).toEqual(['alpha-capital', 'ftmo', 'fundednext', 'tradeify']);
    expect(SAMPLE_DATASET.payouts).toHaveLength(16);
    const months = new Set(SAMPLE_DATASET.challenges.map((challenge) => challenge.purchasedAt?.slice(0, 7)));
    expect(months.size).toBe(11);
  });

  it('passes each stage at the rates shown', () => {
    const funnel = computeFunnel(SAMPLE_DATASET);
    const rate = (phase: string) => funnel.phases.find((row) => row.phase === phase)?.passRate;
    expect(rate('phase1')).toBeCloseTo(15 / 23);
    expect(rate('phase2')).toBeCloseTo(8 / 15);
    expect(funnel.toFundedRate).toBeCloseTo(8 / 24);
  });
});

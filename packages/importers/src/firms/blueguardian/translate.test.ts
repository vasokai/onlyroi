import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { blueguardianCollector } from './collect';
import { scenarioRoutes } from './fixtures';
import { blueguardianTranslator } from './translate';

async function collected() {
  const context = createFakeContext(scenarioRoutes());
  await blueguardianCollector.collect(context);
  return blueguardianTranslator.translate(context.records);
}

describe('blueguardian translate', () => {
  it('produces a valid dataset filed under this firm alone', async () => {
    const dataset = await collected();
    expect(datasetSchema.safeParse(dataset).success).toBe(true);
    const rows = [...dataset.accounts, ...dataset.challenges, ...dataset.payouts, ...dataset.trades];
    for (const row of rows) {
      expect(row.firm).toBe('blueguardian');
      expect(row.id.startsWith('blueguardian:')).toBe(true);
    }
  });

  it('links phases into purchases and attaches payouts and trades to their accounts', async () => {
    const dataset = await collected();
    expect(dataset.challenges).toHaveLength(3);
    expect(dataset.challenges.find((challenge) => challenge.externalId === '3100001')).toMatchObject({
      fee: 70.85,
      feeSource: 'firm',
      accountIds: ['blueguardian:3100001', 'blueguardian:3100002', 'blueguardian:3100003'],
    });
    expect(dataset.payouts.map((payout) => payout.accountId)).toEqual(Array(3).fill('blueguardian:3100003'));
    expect(dataset.trades.map((trade) => trade.accountId)).toEqual(['blueguardian:3100001']);
  });
});

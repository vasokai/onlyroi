import { describe, expect, it } from 'vitest';
import { challenge, payout } from '../testing/builders';
import { applyCorrections, correctionSchema } from './correction';
import { EMPTY_DATASET } from './dataset';

describe('applyCorrections', () => {
  it('puts the user value over the firm value and says which fields were touched', () => {
    const dataset = applyCorrections(
      {
        ...EMPTY_DATASET,
        challenges: [challenge({ id: 'acme:c1', fee: null, feeSource: 'unknown' }), challenge({ id: 'acme:c2' })],
        payouts: [payout({ id: 'acme:p1', listedAmount: 1000, traderShare: 1 })],
      },
      [
        { entityId: 'acme:c1', field: 'challenge.fee', value: 89 },
        { entityId: 'acme:c1', field: 'challenge.note', value: 'Bought with a coupon' },
        { entityId: 'acme:p1', field: 'payout.traderShare', value: 0.8 },
      ],
    );
    expect(dataset.challenges[0]).toMatchObject({
      fee: 89,
      feeSource: 'user',
      note: 'Bought with a coupon',
      corrected: ['challenge.fee', 'challenge.note'],
    });
    expect(dataset.challenges[1]?.corrected).toBeUndefined();
    expect(dataset.payouts[0]).toMatchObject({ traderShare: 0.8, corrected: ['payout.traderShare'] });
  });

  it('ignores a correction whose field belongs to another kind of record', () => {
    const dataset = applyCorrections({ ...EMPTY_DATASET, challenges: [challenge({ id: 'acme:x', fee: 50 })] }, [
      { entityId: 'acme:x', field: 'payout.listedAmount', value: 999 },
    ]);
    expect(dataset.challenges[0]?.fee).toBe(50);
  });
});

describe('correctionSchema', () => {
  it('holds each field to its own kind of value', () => {
    expect(correctionSchema.safeParse({ entityId: 'a', field: 'challenge.fee', value: 10 }).success).toBe(true);
    expect(correctionSchema.safeParse({ entityId: 'a', field: 'challenge.fee', value: -1 }).success).toBe(false);
    expect(correctionSchema.safeParse({ entityId: 'a', field: 'challenge.fee', value: 'ten' }).success).toBe(false);
    expect(correctionSchema.safeParse({ entityId: 'a', field: 'payout.traderShare', value: 1.2 }).success).toBe(false);
    expect(correctionSchema.safeParse({ entityId: 'a', field: 'trade.pnl', value: 1 }).success).toBe(false);
  });
});

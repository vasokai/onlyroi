import { describe, expect, it } from 'vitest';
import { applyCorrections } from '../model/correction';
import { EMPTY_DATASET } from '../model/dataset';
import { challenge } from '../testing/builders';
import { findGaps } from './find-gaps';

const dataset = {
  ...EMPTY_DATASET,
  challenges: [
    challenge({ id: 'acme:paid' }),
    challenge({ id: 'acme:unknown', fee: null, feeSource: 'unknown' }),
    challenge({ id: 'acme:listed', fee: 149, feeSource: 'estimate' }),
    challenge({ id: 'acme:unnamed', program: ' ' }),
  ],
};

describe('findGaps', () => {
  it('names each field the firm left out or only approximated', () => {
    expect(findGaps(dataset)).toEqual([
      { entityId: 'acme:unknown', firm: 'acme', field: 'challenge.fee', kind: 'missing' },
      { entityId: 'acme:listed', firm: 'acme', field: 'challenge.fee', kind: 'estimate' },
      { entityId: 'acme:unnamed', firm: 'acme', field: 'challenge.program', kind: 'missing' },
    ]);
  });

  it('is closed by the user value, including one that only confirms the estimate', () => {
    const settled = applyCorrections(dataset, [
      { entityId: 'acme:unknown', field: 'challenge.fee', value: 0 },
      { entityId: 'acme:listed', field: 'challenge.fee', value: 149 },
      { entityId: 'acme:unnamed', field: 'challenge.program', value: '2-Step 10K' },
    ]);
    expect(findGaps(settled)).toEqual([]);
  });
});

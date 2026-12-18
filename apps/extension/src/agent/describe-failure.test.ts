import { FirmRequestError } from '@onlyroi/importers';
import { describe, expect, it } from 'vitest';
import { describeFailure } from './describe-failure';

describe('describeFailure', () => {
  it('names the address path of a refused request, never its query', () => {
    const error = new FirmRequestError('https://api.example.com/v3/history?account_id=a1', 404);
    expect(describeFailure(error)).toBe('/v3/history answered 404');
  });

  it('names a Convex query by its function', () => {
    expect(describeFailure(new FirmRequestError('payouts:getPayoutContext', 422))).toBe(
      'payouts:getPayoutContext answered 422',
    );
  });
});

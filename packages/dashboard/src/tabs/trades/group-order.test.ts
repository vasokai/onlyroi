import { summarizeResults } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { barShare, orderGroups } from './group-order';

const group = (key: string, net: number) => ({ key, stats: summarizeResults([net]) });
const GROUPS = [group('AUDCAD', -1), group('BTC', 2500), group('EURUSD', -48000), group('GBPJPY', 500)];

describe('orderGroups', () => {
  it('puts symbols that made money first, then the largest losses', () => {
    expect(orderGroups(GROUPS, 'symbol').map((item) => item.key)).toEqual(['BTC', 'GBPJPY', 'EURUSD', 'AUDCAD']);
  });

  it('leaves weekdays and hours in the order they come', () => {
    expect(orderGroups(GROUPS, 'weekday').map((item) => item.key)).toEqual(['AUDCAD', 'BTC', 'EURUSD', 'GBPJPY']);
  });
});

describe('barShare', () => {
  it('measures every bar against the largest result, gain or loss', () => {
    expect(barShare(-48000, GROUPS)).toBe(100);
    expect(barShare(2400, GROUPS)).toBe(5);
    expect(barShare(10, [])).toBe(0);
  });
});

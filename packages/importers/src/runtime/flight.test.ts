import { describe, expect, it } from 'vitest';
import { flightProp, flightProps, flightRows } from './flight';

const PAYLOAD = [
  '0:{"b":"build"}',
  '1:I["module",["chunk.js"],"Component"]',
  '2:T12,some text chunk',
  '3:["$","$L1",null,{"children":["$","div",null,{"accounts":[{"id":"a1"}]}]}]',
  'not a row',
].join('\n');

describe('flight payload', () => {
  it('reads the JSON entries and skips the rest', () => {
    expect(flightRows(PAYLOAD)).toHaveLength(2);
  });

  it('finds a prop wherever it is nested', () => {
    expect(flightProp(flightRows(PAYLOAD), 'accounts')).toEqual([{ id: 'a1' }]);
    expect(flightProp(flightRows(PAYLOAD), 'payouts')).toBeUndefined();
  });

  it('finds every occurrence of a prop', () => {
    const rows = flightRows(`${PAYLOAD}\n4:{"tabs":[{"accounts":[{"id":"a2"}]},{"accounts":[]}]}`);
    expect(flightProps(rows, 'accounts')).toEqual([[{ id: 'a1' }], [{ id: 'a2' }], []]);
    expect(flightProps(rows, 'payouts')).toEqual([]);
  });
});

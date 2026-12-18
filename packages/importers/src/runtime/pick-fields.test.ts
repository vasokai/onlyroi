import { describe, expect, it } from 'vitest';
import { pickFields } from './pick-fields';

describe('pickFields', () => {
  it('keeps only named fields, reading nested ones by dotted path', () => {
    const row = { login: 7, password: 'hunter2', state: { balance: '10.5', margin: null }, extra: [1] };
    expect(pickFields(row, ['login', 'state.balance', 'state.margin', 'missing'])).toEqual({
      login: 7,
      'state.balance': '10.5',
      'state.margin': null,
    });
  });

  it('returns nothing for a non-object', () => {
    expect(pickFields('text', ['a'])).toEqual({});
  });
});

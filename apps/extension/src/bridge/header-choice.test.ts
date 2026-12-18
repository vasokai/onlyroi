import { describe, expect, it } from 'vitest';
import { chooseHeader } from './header-choice';

const jwt = (payload: object) => `Bearer h.${btoa(JSON.stringify(payload)).replace(/=+$/, '')}.s`;
const root = jwt({ userId: 'u1' });
const scoped = jwt({ userId: 'u1', accountId: 'a1', accountType: 1 });

describe('chooseHeader', () => {
  it('takes the latest value when nothing is preferred', () => {
    expect(chooseHeader(['a', 'b'])).toBe('b');
  });

  it('skips account-scoped tokens sent after the login-wide one', () => {
    expect(chooseHeader([root, scoped], { jwtWithoutClaim: 'accountType' })).toBe(root);
  });

  it('finds nothing when only the wrong kind was seen, or the value is not a JWT', () => {
    expect(chooseHeader([scoped, 'opaque'], { jwtWithoutClaim: 'accountType' })).toBeUndefined();
  });
});

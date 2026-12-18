import { describe, expect, it } from 'vitest';
import { challengeOutcome } from './challenge-outcome';
import type { ChallengeRow } from './challenge-rows';

const step = (phase: string, status: string) => ({ account: { phase, status }, paidOut: 0 });
const row = (steps: ReturnType<typeof step>[], paidOut = 0) =>
  ({ steps, paidOut, furthest: steps.at(-1)?.account.phase ?? null }) as unknown as ChallengeRow;

describe('challengeOutcome', () => {
  it('names the phase a running challenge is in', () => {
    expect(challengeOutcome(row([step('phase1', 'passed'), step('phase2', 'active')]))).toEqual({
      kind: 'running',
      phase: 'phase2',
    });
  });

  it('says paid once any money came back, and funded when it reached funded without any', () => {
    const funded = [step('phase1', 'passed'), step('phase2', 'passed'), step('funded', 'failed')];
    expect(challengeOutcome(row(funded, 500))).toEqual({ kind: 'paid', running: false });
    expect(challengeOutcome(row(funded))).toEqual({ kind: 'funded', running: false });
  });

  it('keeps saying what a funded account paid while it is still open', () => {
    const open = [step('phase1', 'passed'), step('phase2', 'passed'), step('funded', 'active')];
    expect(challengeOutcome(row(open, 500))).toEqual({ kind: 'paid', running: true });
    expect(challengeOutcome(row(open))).toEqual({ kind: 'funded', running: true });
  });

  it('names the phase it was lost in, and says so when no account is linked', () => {
    expect(challengeOutcome(row([step('phase1', 'passed'), step('phase2', 'failed')]))).toEqual({
      kind: 'lost',
      phase: 'phase2',
    });
    expect(challengeOutcome(row([]))).toEqual({ kind: 'unlinked' });
  });
});

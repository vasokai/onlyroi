import { SYNC_REFUSALS, type SyncOutcome } from '@onlyroi/store';

// Outcomes the user can put right themselves; the rest are failures on our side or the firm's.
const ACTIONABLE: readonly SyncOutcome[] = ['needs-login', 'other-login'];

export const outcomeTone = (outcome: SyncOutcome) => (ACTIONABLE.includes(outcome) ? 'warning' : 'error');

// A refusal is told once, in its dialog; a strip would repeat it every time the panel opens.
export const staysOnScreen = (outcome: SyncOutcome) =>
  outcome !== 'success' && !SYNC_REFUSALS.some((refusal) => refusal === outcome);

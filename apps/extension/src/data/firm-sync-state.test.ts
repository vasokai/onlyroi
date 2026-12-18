import { describe, expect, it } from 'vitest';
import { firmSyncState } from './firm-sync-state';

const SYNCED = '2026-12-01T10:00:00.000Z';

describe('firmSyncState', () => {
  it('reads a firm with no sync behind it as never synced', () => {
    expect(firmSyncState(undefined)).toBe('never');
    expect(firmSyncState({ lastOutcome: null, lastSyncedAt: null })).toBe('never');
  });

  it('does not connect a firm whose only sync was refused', () => {
    expect(firmSyncState({ lastOutcome: 'other-login', lastSyncedAt: null })).toBe('never');
  });

  it('keeps a firm that synced before, and says its later sync was refused', () => {
    expect(firmSyncState({ lastOutcome: 'other-login', lastSyncedAt: SYNCED })).toBe('other-login');
  });

  it('keeps a firm whose first sync fell short for a reason the user can put right', () => {
    expect(firmSyncState({ lastOutcome: 'needs-login', lastSyncedAt: null })).toBe('needs-login');
    expect(firmSyncState({ lastOutcome: 'success', lastSyncedAt: SYNCED })).toBe('success');
  });
});

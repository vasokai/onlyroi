import type { FirmSummary } from '@onlyroi/core';

export interface FirmCounts {
  challenges: number;
  accounts: number;
  trades: number;
}

export function firmCounts(summary: FirmSummary | undefined): FirmCounts {
  return {
    challenges: summary?.overview.challengeCount ?? 0,
    accounts: summary?.funnel.phases.reduce((total, phase) => total + phase.total, 0) ?? 0,
    trades: summary?.tradeCount ?? 0,
  };
}

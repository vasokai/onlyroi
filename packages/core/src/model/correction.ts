import { z } from 'zod';
import type { Account } from './account';
import type { Challenge } from './challenge';
import type { CorrectionField } from './correction-fields';
import type { Dataset } from './dataset';
import type { Payout } from './payout';

const MAX_MONEY = 100_000_000;
const entityId = z.string().min(1).max(200);
const money = z.number().nonnegative().max(MAX_MONEY);
const note = z.string().trim().min(1).max(500);

export const correctionSchema = z.discriminatedUnion('field', [
  z.object({ entityId, field: z.literal('challenge.fee'), value: money }),
  z.object({ entityId, field: z.literal('challenge.program'), value: z.string().trim().min(1).max(120) }),
  z.object({ entityId, field: z.literal('challenge.note'), value: note }),
  z.object({ entityId, field: z.literal('account.note'), value: note }),
  z.object({ entityId, field: z.literal('payout.listedAmount'), value: money }),
  z.object({ entityId, field: z.literal('payout.traderShare'), value: z.number().min(0).max(1) }),
  z.object({ entityId, field: z.literal('payout.note'), value: note }),
]);

/** The user's own value for one field of one record. It wins over what the firm reported and survives every sync. */
export type Correction = z.infer<typeof correctionSchema>;

type Corrected<T> = T & { corrected?: CorrectionField[] };

function patch<T extends { id: string }>(
  rows: readonly T[],
  byEntity: ReadonlyMap<string, Correction[]>,
  apply: (row: T, correction: Correction) => T,
): Corrected<T>[] {
  return rows.map((row) => {
    const own = byEntity.get(row.id);
    if (!own) return row;
    return { ...own.reduce(apply, row), corrected: own.map((correction) => correction.field) };
  });
}

function onChallenge(challenge: Challenge, correction: Correction): Challenge {
  if (correction.field === 'challenge.fee') return { ...challenge, fee: correction.value, feeSource: 'user' };
  if (correction.field === 'challenge.program') return { ...challenge, program: correction.value };
  if (correction.field === 'challenge.note') return { ...challenge, note: correction.value };
  return challenge;
}

function onAccount(account: Account, correction: Correction): Account {
  return correction.field === 'account.note' ? { ...account, note: correction.value } : account;
}

function onPayout(payout: Payout, correction: Correction): Payout {
  if (correction.field === 'payout.listedAmount') return { ...payout, listedAmount: correction.value };
  if (correction.field === 'payout.traderShare') return { ...payout, traderShare: correction.value };
  if (correction.field === 'payout.note') return { ...payout, note: correction.value };
  return payout;
}

export function applyCorrections(dataset: Dataset, corrections: readonly Correction[]): Dataset {
  if (corrections.length === 0) return dataset;
  const byEntity = new Map<string, Correction[]>();
  for (const correction of corrections) {
    byEntity.set(correction.entityId, [...(byEntity.get(correction.entityId) ?? []), correction]);
  }
  return {
    ...dataset,
    challenges: patch(dataset.challenges, byEntity, onChallenge),
    accounts: patch(dataset.accounts, byEntity, onAccount),
    payouts: patch(dataset.payouts, byEntity, onPayout),
  };
}

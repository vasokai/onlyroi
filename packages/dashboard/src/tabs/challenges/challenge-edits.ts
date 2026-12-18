import type { CellEdit } from '@onlyroi/ui';
import { COPY } from '../../copy';
import type { DashboardSource } from '../../data/types';
import { correctionEdit } from '../../shared/correction-edit';
import { parseAmount } from '../../shared/parse-amount';
import type { ChallengeRow } from './challenge-rows';

export interface ChallengeEdits {
  fee: CellEdit<ChallengeRow>;
  note: CellEdit<ChallengeRow>;
}

/** What the user may correct on a challenge; each is kept as their own value over the firm's. */
export function challengeEdits(source: DashboardSource): ChallengeEdits {
  const text = COPY.challenges;
  return {
    fee: correctionEdit({
      source,
      field: 'challenge.fee',
      entityId: (row) => row.challenge.id,
      label: (row) => text.feeLabel(row.challenge.program),
      text: (row) => (row.challenge.fee === null ? '' : String(row.challenge.fee)),
      parse: parseAmount,
      invalid: text.invalidFee,
    }),
    note: correctionEdit({
      source,
      field: 'challenge.note',
      entityId: (row) => row.challenge.id,
      label: (row) => COPY.notes.label(row.challenge.program),
      text: (row) => row.challenge.note ?? '',
      invalid: COPY.notes.invalid,
    }),
  };
}

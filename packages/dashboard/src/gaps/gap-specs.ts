import type { Challenge, GapField } from '@onlyroi/core';
import { COPY } from '../copy';
import { formatMoneyWhole } from '../format/money';
import { parseAmount } from '../shared/parse-amount';

export interface GapSpec {
  inputMode: 'decimal' | 'text';
  /** Challenges sharing this are the same product, so one value can be given to all of them. */
  groupKey(challenge: Challenge): string;
  groupLabel(challenge: Challenge): string;
  /** What the field holds now, as it would be typed. */
  text(challenge: Challenge): string;
  /** The typed text as the value to store, or `null` when it is not one. */
  toValue(text: string): number | string | null;
}

const programOf = (challenge: Challenge) => challenge.program.trim() || COPY.gaps.unnamed;
const sizeOf = (challenge: Challenge) => formatMoneyWhole(challenge.size);

// Many firms put the size in the program's name already.
function feeGroupLabel(challenge: Challenge): string {
  const program = programOf(challenge);
  const size = sizeOf(challenge);
  return program.includes(size) ? program : `${program} · ${size}`;
}

export const GAP_SPECS: Record<GapField, GapSpec> = {
  'challenge.fee': {
    inputMode: 'decimal',
    groupKey: (challenge) => `${challenge.program.trim()}|${challenge.size}`,
    groupLabel: feeGroupLabel,
    text: (challenge) => (challenge.fee === null ? '' : String(challenge.fee)),
    toValue: parseAmount,
  },
  'challenge.program': {
    inputMode: 'text',
    groupKey: (challenge) => String(challenge.size),
    groupLabel: sizeOf,
    text: (challenge) => challenge.program.trim(),
    toValue: (text) => text.trim() || null,
  },
};

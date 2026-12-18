import type { CorrectionField } from '../model/correction-fields';

/** The fields a firm may leave out or only approximate, each of which the user can supply. */
export const GAP_FIELDS = ['challenge.fee', 'challenge.program'] as const satisfies readonly CorrectionField[];
export type GapField = (typeof GAP_FIELDS)[number];

/** `missing`: the firm gave nothing. `estimate`: a figure exists, but it is not what the user was charged. */
export const GAP_KINDS = ['missing', 'estimate'] as const;
export type GapKind = (typeof GAP_KINDS)[number];

/** One field of one record that only the user can settle. A correction on that field closes it. */
export interface Gap {
  entityId: string;
  firm: string;
  field: GapField;
  kind: GapKind;
}

export const gapKey = (gap: Pick<Gap, 'entityId' | 'field'>) => `${gap.field}|${gap.entityId}`;

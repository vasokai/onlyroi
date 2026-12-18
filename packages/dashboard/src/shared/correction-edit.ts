import { correctionSchema, type CorrectionField } from '@onlyroi/core';
import type { CellEdit } from '@onlyroi/ui';
import type { DashboardSource } from '../data/types';

interface CorrectionEditOptions<TRow> {
  source: DashboardSource;
  field: CorrectionField;
  entityId(row: TRow): string;
  label(row: TRow): string;
  text(row: TRow): string;
  /** Turns the typed text into what the field stores; text fields store it as typed. */
  parse?(text: string): number | null;
  invalid: string;
}

/** A cell whose edits are kept as the user's own value; clearing it goes back to the firm's. */
export function correctionEdit<TRow>(options: CorrectionEditOptions<TRow>): CellEdit<TRow> {
  const { source, field, parse } = options;
  return {
    label: options.label,
    text: options.text,
    inputMode: parse ? 'decimal' : 'text',
    commit(row, typed) {
      const entityId = options.entityId(row);
      if (typed.trim() === '') return void source.clearCorrection(entityId, field);
      const correction = correctionSchema.safeParse({ entityId, field, value: parse ? parse(typed) : typed });
      if (!correction.success) return options.invalid;
      void source.setCorrection(correction.data);
    },
  };
}

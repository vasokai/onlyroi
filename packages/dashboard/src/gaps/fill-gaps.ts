import { correctionSchema, type Challenge, type Correction, type GapField } from '@onlyroi/core';
import type { DashboardSource } from '../data/types';
import { GAP_SPECS } from './gap-specs';

/** The typed text as the user's own value for one challenge, or `null` when it cannot be kept. */
export function toCorrection(field: GapField, challenge: Challenge, text: string): Correction | null {
  const parsed = correctionSchema.safeParse({ entityId: challenge.id, field, value: GAP_SPECS[field].toValue(text) });
  return parsed.success ? parsed.data : null;
}

/** Stores one typed value on a challenge. Returns whether it was accepted. */
export function fillGap(source: DashboardSource, field: GapField, challenge: Challenge, text: string): boolean {
  const correction = toCorrection(field, challenge, text);
  if (correction) void source.setCorrection(correction);
  return correction !== null;
}

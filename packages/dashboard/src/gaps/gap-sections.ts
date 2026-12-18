import { GAP_FIELDS, gapKey, groupBy, type Challenge, type Dataset, type Gap, type GapField } from '@onlyroi/core';
import { GAP_SPECS } from './gap-specs';

export interface GapRow {
  key: string;
  challenge: Challenge;
  /** `null` once the user has settled it; the row stays, so a value can be corrected later. */
  gap: Gap | null;
}

export interface GapGroup {
  key: string;
  label: string;
  rows: GapRow[];
}

export interface GapFirm {
  firm: string;
  groups: GapGroup[];
  open: number;
}

export interface GapSection {
  field: GapField;
  firms: GapFirm[];
  total: number;
  open: number;
}

const openIn = (rows: readonly GapRow[]) => rows.filter((row) => row.gap).length;

function sectionOf(field: GapField, rows: GapRow[]): GapSection {
  const spec = GAP_SPECS[field];
  const firms = [...groupBy(rows, (row) => row.challenge.firm)].map(([firm, ofFirm]): GapFirm => {
    const groups = [...groupBy(ofFirm, (row) => spec.groupKey(row.challenge))].map(([key, ofGroup]): GapGroup => ({
      key,
      label: spec.groupLabel(ofGroup[0]!.challenge),
      rows: ofGroup,
    }));
    return { firm, groups, open: openIn(ofFirm) };
  });
  return { field, firms, total: rows.length, open: openIn(rows) };
}

/**
 * The fields the user supplies, laid out as they are filled in: by field, then firm, then product.
 * A row is listed while it is open and ever after, so what was typed can be changed.
 */
export function gapSections(dataset: Dataset, gaps: readonly Gap[]): GapSection[] {
  const open = new Map(gaps.map((gap) => [gapKey(gap), gap]));
  return GAP_FIELDS.flatMap((field) => {
    const rows = dataset.challenges.flatMap((challenge): GapRow[] => {
      const key = gapKey({ entityId: challenge.id, field });
      const gap = open.get(key) ?? null;
      return gap || challenge.corrected?.includes(field) ? [{ key, challenge, gap }] : [];
    });
    return rows.length > 0 ? [sectionOf(field, rows)] : [];
  });
}

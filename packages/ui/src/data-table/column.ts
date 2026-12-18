import type { ReactNode } from 'react';

export type CellValue = string | number | null;

export interface CellEdit<TRow> {
  /** The accessible name of the cell, e.g. "Fee paid for 2 Step $10,000". */
  label(row: TRow): string;
  /** What the editor opens with. */
  text(row: TRow): string;
  /** Saves the typed text, or returns why it cannot be saved. */
  commit(row: TRow, text: string): string | undefined;
  inputMode?: 'decimal' | 'text';
}

/** What a row opens to show beneath itself. */
export interface RowDetail<TRow> {
  /** The accessible name of the control that opens it, e.g. "Details of order 103304". */
  label(row: TRow): string;
  render(row: TRow): ReactNode;
}

export interface DataColumn<TRow> {
  id: string;
  header: string;
  /** What the column sorts by, and what it shows when there is no `render`. */
  value(row: TRow): CellValue;
  render?(row: TRow): ReactNode;
  numeric?: boolean;
  /** Long content may run onto more lines instead of widening the table. */
  wrap?: boolean;
  sortable?: boolean;
  /** Left out on a narrow screen, where only the columns that matter most fit. */
  wideOnly?: boolean;
  edit?: CellEdit<TRow>;
}

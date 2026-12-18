import type { Exchange, SocketMessage, StorageNote } from '../types';

export const RECORDER_EVENT = 'onlyroi:recorder:1';

/** What the page reports while it is being recorded. */
export type Captured =
  | { what: 'exchange'; exchange: Exchange }
  | { what: 'socket'; url: string; message: SocketMessage }
  | { what: 'storage'; notes: StorageNote[] };

export interface RecorderEvent {
  kind: typeof RECORDER_EVENT;
  captured: Captured;
}

/** The same report on its way from the page's tab to the recorder's own page. */
export interface RecorderMessage {
  recorder: Captured;
}

export const isRecorderEvent = (value: unknown): value is RecorderEvent =>
  typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === RECORDER_EVENT;

export const isRecorderMessage = (value: unknown): value is RecorderMessage =>
  typeof value === 'object' && value !== null && 'recorder' in value;

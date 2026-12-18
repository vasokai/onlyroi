import type { CollectProgress, RawRecord } from '@onlyroi/importers';
import type { CollectResult } from '@onlyroi/importers/runtime';
import type { SyncOutcome, UpsertSummary } from '@onlyroi/store';
import type { Pacing } from '../sync/time-left';

/** `no-session`: the page has not yet sent a request the session could be read from. */
export type AgentOutcome = SyncOutcome | 'no-session';

export const RUN_STOPS = ['cancelled', 'tab-closed', 'stalled'] as const;
export type RunStop = (typeof RUN_STOPS)[number];

export interface RunState {
  runId: string;
  firm: string;
  tabId: number;
  status: 'running' | 'finished';
  outcome: SyncOutcome | null;
  progress: CollectProgress | null;
  summary: UpsertSummary;
  startedAt: string;
  /** When the run last stored records or reported progress. */
  activeAt: string;
  /** Where the pace of the current step is measured from. */
  pacing: Pacing | null;
  /** When the current step should end at the pace so far, kept here so every view shows it at once. */
  finishAt: number | null;
  /** Why the run ended without an outcome: at the user's word, with its tab gone, or after falling silent. */
  stopped: RunStop | null;
  reloaded: boolean;
  /** We opened the tab for this run, so we also put it away or bring it forward at the end. */
  ownsTab: boolean;
  /** The user was taken to the firm's tab for this run, and is brought back to the dashboard when it ends. */
  returns: boolean;
}

export type PopupMessage =
  | { type: 'sync/start'; firm: string; tabId: number }
  | { type: 'sync/refresh'; firm: string }
  | { type: 'sync/connect'; firm: string }
  | { type: 'sync/cancel'; firm: string }
  | { type: 'sync/dismiss'; firm: string };

export type AgentMessage =
  | { type: 'run/records'; runId: string; records: RawRecord[] }
  | { type: 'run/settled'; runId: string; accountIds: string[] }
  | { type: 'run/progress'; runId: string; progress: CollectProgress }
  /** `result` comes with a successful run: whose dashboard it read, which the commit is checked against. */
  | { type: 'run/finished'; runId: string; outcome: AgentOutcome; result: CollectResult | null };

export type BackgroundMessage = PopupMessage | AgentMessage;

export interface AgentJob {
  type: 'agent/run';
  runId: string;
  firm: string;
  settled: string[];
}

export function isAgentJob(message: unknown): message is AgentJob {
  return typeof message === 'object' && message !== null && (message as { type?: unknown }).type === 'agent/run';
}

/** Tells the page to stop asking the firm for more; the run itself is already closed by then. */
export interface AgentCancel {
  type: 'agent/cancel';
  runId: string;
}

export function isAgentCancel(message: unknown): message is AgentCancel {
  return typeof message === 'object' && message !== null && (message as { type?: unknown }).type === 'agent/cancel';
}

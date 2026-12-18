import { findFirmMeta } from '@onlyroi/importers/firms';
import type { CollectResult } from '@onlyroi/importers/runtime';
import { type CommitResult, type SyncOutcome, type UpsertSummary } from '@onlyroi/store';
import { browser } from 'wxt/browser';
import { showDashboard } from '../dashboard-tab/open-on-click';
import { announceDataChanged } from '../data/change-channel';
import { store } from '../data/store';
import { hasFirmAccess } from '../firms/permissions';
import type { AgentCancel, AgentJob, AgentMessage, AgentOutcome, RunState, RunStop } from '../messaging/protocol';
import { injectAgent } from './agent-scripts';
import { awaitingLogin } from './awaiting-login';
import { resumable } from './resumable';
import { findRun, getRun, readRuns, updateRun } from './runs';
import { staging } from './staging';
import { finishTime, pacingFor } from '../sync/time-left';
import { whenTabLoaded } from './tabs';

const EMPTY_SUMMARY: UpsertSummary = { added: 0, changed: 0, unchanged: 0 };
// A run that has said nothing for this long has lost its tab; a long sync that is still reporting is not stale.
const STALE_RUN_MS = 10 * 60_000;

export function isLive(run: RunState | undefined): run is RunState {
  return run?.status === 'running' && Date.now() - Date.parse(run.activeAt) < STALE_RUN_MS;
}

async function dispatch(run: RunState) {
  await injectAgent(run.tabId);
  const job: AgentJob = {
    type: 'agent/run',
    runId: run.runId,
    firm: run.firm,
    // Accounts finished in an earlier, interrupted read count too: they are waiting to be saved with this one.
    settled: [...new Set([...(await store.listSettled(run.firm)), ...(await staging.settled(run.firm))])],
  };
  await browser.tabs.sendMessage(run.tabId, job);
}

// A tab opened only to sync is closed again, unless the firm wants a login: then it is where to do it.
async function releaseTab(tabId: number, outcome: RunState['outcome']) {
  const done = outcome === 'needs-login' ? browser.tabs.update(tabId, { active: true }) : browser.tabs.remove(tabId);
  await done.catch(() => undefined);
}

// Saves everything the run read, in one go. A sync that cannot be saved has failed, whatever the firm said.
async function saved(run: RunState, read: CollectResult, now: string): Promise<CommitResult | null> {
  try {
    return await staging.commit(run.firm, store, read, now);
  } catch (error) {
    const reason = error instanceof Error ? error.name : 'unknown';
    console.warn(`[Only ROI] ${run.firm} was read in full but could not be saved: ${reason}`);
    return null;
  }
}

/** The run's outcome once the commit has had its say: a refused sync ends as the reason it was refused. */
function settledOutcome(reported: SyncOutcome, committed: CommitResult | null): SyncOutcome {
  if (reported !== 'success') return reported;
  if (!committed) return 'failed';
  return committed.status === 'refused' ? committed.refusal : 'success';
}

async function finish(run: RunState, reported: SyncOutcome, read: CollectResult | null = null) {
  const now = new Date().toISOString();
  const committed = reported === 'success' && read ? await saved(run, read, now) : null;
  const outcome = settledOutcome(reported, committed);
  const summary = committed?.status === 'saved' ? committed.summary : null;
  // Only a sync the firm itself cut short keeps what it read, for the next one to carry on from.
  if (outcome === 'failed') await resumable.set(run.firm, true);
  else {
    await resumable.set(run.firm, false);
    if (outcome !== 'success') await staging.discard(run.firm);
  }
  const connection = await store.getConnection(run.firm);
  await store.saveConnection({
    ...connection,
    lastOutcome: outcome,
    lastSummary: summary ?? EMPTY_SUMMARY,
    lastSyncedAt: outcome === 'success' ? now : connection.lastSyncedAt,
  });
  await updateRun(run.firm, (current) => ({
    ...(current ?? run),
    status: 'finished',
    outcome,
    summary: summary ?? EMPTY_SUMMARY,
  }));
  announceDataChanged();
  if (run.ownsTab) await releaseTab(run.tabId, outcome);
  if (!run.returns) return;
  // A firm asking for a login keeps the user on its tab, and is read by itself once they are in.
  if (outcome === 'needs-login') return awaitingLogin.wait(run.firm, run.tabId, run.ownsTab);
  await awaitingLogin.done(run.firm);
  await showDashboard();
}

/** Ends a run that will never report: nothing it read is kept, and the firm's last result is left as it was. */
async function stop(run: RunState, stopped: RunStop) {
  await updateRun(run.firm, (current) => ({ ...(current ?? run), status: 'finished', outcome: null, stopped }));
  await staging.discard(run.firm);
  await resumable.set(run.firm, false);
  const cancel: AgentCancel = { type: 'agent/cancel', runId: run.runId };
  await browser.tabs.sendMessage(run.tabId, cancel).catch(() => undefined);
  announceDataChanged();
  if (run.ownsTab) await releaseTab(run.tabId, null);
  if (run.returns && stopped !== 'tab-closed') await showDashboard();
}

interface SyncOptions {
  ownsTab?: boolean;
  returns?: boolean;
  /** Set to keep the tab from being reloaded when it has no session yet. */
  reloaded?: boolean;
}

/** One run per firm: a second click while one is live joins it instead of starting another. */
export async function startSync(
  firm: string,
  tabId: number,
  { ownsTab = false, returns = false, reloaded = false }: SyncOptions = {},
): Promise<void> {
  if (!findFirmMeta(firm) || isLive(await getRun(firm))) return;
  // A new sync starts clean, unless the last one was cut short by the firm and left its reading to carry on from.
  if (!(await resumable.has(firm))) await staging.discard(firm);
  const run: RunState = {
    runId: crypto.randomUUID(),
    firm,
    tabId,
    status: 'running',
    outcome: null,
    progress: null,
    summary: EMPTY_SUMMARY,
    startedAt: new Date().toISOString(),
    activeAt: new Date().toISOString(),
    stopped: null,
    pacing: null,
    finishAt: null,
    reloaded,
    ownsTab,
    returns,
  };
  await updateRun(firm, () => run);
  try {
    await dispatch(run);
  } catch {
    await finish(run, 'failed');
  }
}

/** Stops the firm's sync if one is running, and forgets anything an earlier one left waiting. */
export async function cancelSync(firm: string): Promise<void> {
  const run = await getRun(firm);
  if (run?.status === 'running') return stop(run, 'cancelled');
  await staging.discard(firm);
  await resumable.set(firm, false);
}

/** The reason a run stopped has been read; it need not be shown again. */
export function dismissStop(firm: string): Promise<void> {
  return updateRun(firm, (current) => ({ ...(current as RunState), stopped: null }));
}

function leftTheFirm(run: RunState, url: string): boolean {
  const meta = findFirmMeta(run.firm);
  return !meta?.matches.some((pattern) => url.startsWith(pattern.replace(/\*$/, '')));
}

// Each page the firm's tab lands on after a login was wanted may be the one past it.
async function resumeAfterLogin(tabId: number, url: string | undefined) {
  for (const [firm, { ownsTab }] of await awaitingLogin.inTab(tabId)) {
    const meta = findFirmMeta(firm);
    if (!url || !meta?.matches.some((pattern) => url.startsWith(pattern.replace(/\*$/, '')))) continue;
    // Never reloaded here: the user may be halfway through typing a password.
    await startSync(firm, tabId, { ownsTab, returns: true, reloaded: true });
  }
}

/** A sync runs inside its tab, so it ends with the tab: closed, or taken to another site. */
export function watchTabs() {
  const stopIn = async (tabId: number, gone: (run: RunState) => boolean) => {
    for (const run of Object.values(await readRuns())) {
      if (run.status === 'running' && run.tabId === tabId && gone(run)) await stop(run, 'tab-closed');
    }
  };
  browser.tabs.onRemoved.addListener((tabId) => {
    void stopIn(tabId, () => true);
    void awaitingLogin.closed(tabId);
  });
  browser.tabs.onUpdated.addListener((tabId, change, tab) => {
    const { url } = change;
    if (url) void stopIn(tabId, (run) => leftTheFirm(run, url));
    if (change.status === 'complete') void resumeAfterLogin(tabId, tab.url);
  });
}

/**
 * Puts right whatever the background missed while it was asleep or the browser was shut: a run whose tab is
 * gone, one that has said nothing for too long, and anything read by a sync that never ended.
 */
export async function reconcileRuns() {
  const runs = await readRuns();
  for (const run of Object.values(runs)) {
    if (run.status !== 'running') continue;
    const tab = await browser.tabs.get(run.tabId).catch(() => null);
    if (!tab) await stop(run, 'tab-closed');
    else if (!isLive(run)) await stop(run, 'stalled');
  }
  const kept = await resumable.list();
  const running = Object.values(await readRuns()).filter((run) => run.status === 'running');
  if (running.length === 0 && kept.length === 0) await staging.clear();
}

// The page had not sent a request yet, so there was no session to reuse: reload once with the agent in place.
async function retryAfterReload(run: RunState) {
  const meta = findFirmMeta(run.firm);
  if (run.reloaded || !meta || !(await hasFirmAccess(meta))) return finish(run, 'needs-login');
  await updateRun(run.firm, (current) => ({
    ...(current ?? run),
    reloaded: true,
    progress: null,
    pacing: null,
    finishAt: null,
  }));
  try {
    await browser.tabs.reload(run.tabId);
    await whenTabLoaded(run.tabId);
    await dispatch({ ...run, reloaded: true });
  } catch {
    await finish(run, 'failed');
  }
}

async function onFinished(run: RunState, outcome: AgentOutcome, read: CollectResult | null) {
  if (outcome === 'no-session') return retryAfterReload(run);
  return finish(run, outcome, read);
}

export async function handleAgentMessage(message: AgentMessage): Promise<void> {
  const run = await findRun(message.runId);
  if (!run || run.status !== 'running') return;
  switch (message.type) {
    case 'run/records':
      await staging.add(run.firm, message.records);
      return updateRun(run.firm, (current) => ({ ...(current ?? run), activeAt: new Date().toISOString() }));
    case 'run/settled':
      return staging.settle(run.firm, message.accountIds);
    case 'run/progress':
      return updateRun(run.firm, (current) => {
        const base = current ?? run;
        const at = Date.now();
        const pacing = pacingFor(message.progress, base.pacing ?? null, at);
        return {
          ...base,
          progress: message.progress,
          pacing,
          finishAt: finishTime(message.progress, pacing),
          activeAt: new Date(at).toISOString(),
        };
      });
    case 'run/finished':
      return onFinished((await findRun(message.runId)) ?? run, message.outcome, message.result);
  }
}

import { browser } from 'wxt/browser';
import type { RunState } from '../messaging/protocol';

const KEY = 'runs';
type Runs = Record<string, RunState>;

// Session storage outlives the service worker being stopped mid-run, and is cleared when the browser closes.
/** Every firm's latest run, by firm. */
export async function readRuns(): Promise<Runs> {
  const stored = await browser.storage.session.get(KEY);
  return (stored[KEY] as Runs | undefined) ?? {};
}

export async function getRun(firm: string): Promise<RunState | undefined> {
  return (await readRuns())[firm];
}

export async function findRun(runId: string): Promise<RunState | undefined> {
  return Object.values(await readRuns()).find((run) => run.runId === runId);
}

let writing: Promise<void> = Promise.resolve();

/** Updates are queued: progress and record messages arrive together and must not overwrite each other. */
export function updateRun(firm: string, change: (run: RunState | undefined) => RunState): Promise<void> {
  writing = writing.then(async () => {
    const runs = await readRuns();
    await browser.storage.session.set({ [KEY]: { ...runs, [firm]: change(runs[firm]) } });
  });
  return writing;
}

export function onRunsChanged(listener: (runs: Runs) => void): () => void {
  const handler = (changes: Record<string, { newValue?: unknown }>, area: string) => {
    if (area === 'session' && changes[KEY]) listener((changes[KEY].newValue as Runs | undefined) ?? {});
  };
  browser.storage.onChanged.addListener(handler);
  return () => browser.storage.onChanged.removeListener(handler);
}

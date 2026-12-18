import { findCollector } from '@onlyroi/importers/collectors';
import { runCollector, type CollectResult } from '@onlyroi/importers/runtime';
import { browser } from 'wxt/browser';
import type { AgentJob, AgentMessage, AgentOutcome } from '../messaging/protocol';
import { awaitSession } from './await-session';
import { describeFailure } from './describe-failure';
import { outcomeOf } from './outcome';
import { createPageTransport } from './page-transport';

const send = (message: AgentMessage) => browser.runtime.sendMessage(message);

export async function runJob({ runId, firm, settled }: AgentJob, signal: AbortSignal) {
  const collector = findCollector(firm);
  let outcome: AgentOutcome = 'importer-broken';
  let result: CollectResult | null = null;
  if (!collector) console.warn(`[Only ROI] no importer for ${firm}`);
  if (collector) {
    try {
      result = await runCollector({
        collector,
        settled,
        signal,
        transport: awaitSession(createPageTransport(collector.meta.session)),
        sink: {
          records: async (records) => void (await send({ type: 'run/records', runId, records })),
          settled: async (accountIds) => void (await send({ type: 'run/settled', runId, accountIds })),
          progress: (progress) => void send({ type: 'run/progress', runId, progress }),
        },
      });
      outcome = 'success';
    } catch (error) {
      outcome = outcomeOf(error);
      // In the firm tab's console, so a broken import can be traced to its step without any of the user's data.
      console.warn(`[Only ROI] ${firm} sync ended as ${outcome}: ${describeFailure(error)}`);
    }
  }
  await send({ type: 'run/finished', runId, outcome, result });
}

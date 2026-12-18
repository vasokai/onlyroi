import { FIRM_METAS } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { injectScript } from 'wxt/utils/inject-script';
import { runJob } from '../agent/run-job';
import { isAgentCancel, isAgentJob, type AgentJob } from '../messaging/protocol';

declare global {
  interface Window {
    __tradingRoiAgent?: true;
  }
}

// Registered at runtime for the firms the extension may read, so it is ready as a dashboard loads.
export default defineContentScript({
  matches: FIRM_METAS.flatMap((meta) => meta.matches),
  registration: 'runtime',
  runAt: 'document_start',
  async main() {
    if (window.__tradingRoiAgent) return;
    window.__tradingRoiAgent = true;
    const bridgeReady = injectScript('/page-bridge.js', { keepInDom: false });
    const running = new Map<string, AbortController>();
    const run = async (job: AgentJob) => {
      const controller = new AbortController();
      running.set(job.runId, controller);
      await bridgeReady;
      await runJob(job, controller.signal);
      running.delete(job.runId);
    };
    browser.runtime.onMessage.addListener((message: unknown) => {
      if (isAgentJob(message)) void run(message);
      if (isAgentCancel(message)) running.get(message.runId)?.abort();
    });
    await bridgeReady;
  },
});

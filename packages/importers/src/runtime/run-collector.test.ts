import { describe, expect, it } from 'vitest';
import { UnexpectedResponseError } from '../contract/errors';
import type { FirmCollector } from '../contract/importer';
import type { RawRecord } from '../contract/raw-record';
import { runCollector, type CollectSink } from './run-collector';

const meta: FirmCollector['meta'] = {
  slug: 'acme',
  name: 'Acme',
  categories: ['cfd'],
  stage: 'beta',
  phaseLinks: 'reported',
  importerVersion: 1,
  dashboardUrl: 'https://app.acme.example/',
  matches: ['https://app.acme.example/*'],
  session: { kind: 'cookie' },
  pace: { minIntervalMs: 0, concurrency: 1 },
};

function sink() {
  const calls: string[] = [];
  const stored: RawRecord[] = [];
  const made: CollectSink = {
    records: async (batch) => {
      stored.push(...batch);
      calls.push(`records:${batch.length}`);
    },
    settled: async (ids) => void calls.push(`settled:${ids.join(',')}`),
    progress: () => {},
  };
  return { made, calls, stored };
}

const run = (collector: FirmCollector, target: CollectSink, settled: string[] = []) =>
  runCollector({
    collector,
    sink: target,
    settled,
    signal: new AbortController().signal,
    transport: async () => ({ status: 200, body: {} }),
  });

describe('runCollector', () => {
  it('stores records in batches and settles accounts only after their records', async () => {
    const target = sink();
    await run(
      {
        meta,
        async collect(context) {
          for (let index = 0; index < 250; index += 1) {
            context.emit({ kind: 'trade', externalId: String(index), data: {} });
          }
          context.settle('a1');
        },
      },
      target.made,
    );
    expect(target.calls).toEqual(['records:200', 'records:50', 'settled:a1']);
  });

  it('keeps what was fetched when the collector fails halfway', async () => {
    const target = sink();
    const failing: FirmCollector = {
      meta,
      async collect(context) {
        context.emit({ kind: 'trade', externalId: '1', data: {} });
        throw new Error('boom');
      },
    };
    await expect(run(failing, target.made)).rejects.toThrow('boom');
    expect(target.stored).toHaveLength(1);
  });

  it('tells the collector which accounts are already settled', async () => {
    const seen: boolean[] = [];
    await run(
      {
        meta,
        async collect(context) {
          seen.push(context.isSettled('a1'), context.isSettled('a2'));
        },
      },
      sink().made,
      ['a1'],
    );
    expect(seen).toEqual([true, false]);
  });

  it('returns the firm login and the settled accounts the dashboard still lists', async () => {
    const result = await run(
      {
        meta,
        async collect(context) {
          for (const id of ['a1', 'a2', 'a3'])
            if (!context.isSettled(id)) context.emit({ kind: 'account', externalId: id, data: {} });
          context.identify('u1');
          context.identify('u1');
        },
      },
      sink().made,
      ['a1', 'gone'],
    );
    expect(result).toEqual({ firmLogin: 'u1', stillListed: ['a1'] });
  });

  it('has no firm login when the firm gives none', async () => {
    const result = await run({ meta, async collect() {} }, sink().made);
    expect(result).toEqual({ firmLogin: null, stillListed: [] });
  });

  it('fails a run that reports two different firm logins', async () => {
    const twoPeople: FirmCollector = {
      meta,
      async collect(context) {
        context.identify('u1');
        context.identify('u2');
      },
    };
    await expect(run(twoPeople, sink().made)).rejects.toThrow(UnexpectedResponseError);
  });
});

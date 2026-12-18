import type { CollectContext, CollectProgress } from '../contract/collect-context';
import { FirmRequestError } from '../contract/errors';
import type { RawRecord } from '../contract/raw-record';

export type FakeRoute = (url: URL) => unknown;

export interface FakeContext extends CollectContext {
  records: RawRecord[];
  requests: string[];
  settled: Set<string>;
  progressLog: CollectProgress[];
  /** Every firm login the collector reported, in order. */
  logins: string[];
}

/** Answers each GET from the route keyed by the URL's origin + path, a POST read from `POST <url>`, a page payload from `flight:<url>`, a Convex query from `convex:<path>`; anything else is a 404. */
export function createFakeContext(routes: Record<string, FakeRoute | unknown>, settled: string[] = []): FakeContext {
  const context: FakeContext = {
    records: [],
    requests: [],
    settled: new Set(settled),
    progressLog: [],
    logins: [],
    signal: new AbortController().signal,
    client: {
      async getJson(url, query) {
        const target = new URL(url);
        for (const [key, value] of Object.entries(query ?? {})) target.searchParams.set(key, String(value));
        context.requests.push(target.toString());
        const route = routes[target.origin + target.pathname];
        if (route === undefined) throw new FirmRequestError(target.toString(), 404);
        return typeof route === 'function' ? (route as FakeRoute)(target) : route;
      },
      async getFlight(url) {
        context.requests.push(`flight:${url}`);
        const route = routes[`flight:${url}`];
        if (typeof route !== 'string') throw new FirmRequestError(url, 404);
        return route;
      },
      async readByPost(url, filter) {
        context.requests.push(`POST ${url} ${JSON.stringify(filter)}`);
        const route = routes[`POST ${url}`];
        if (route === undefined) throw new FirmRequestError(url, 404);
        return typeof route === 'function' ? (route as (filter: unknown) => unknown)(filter) : route;
      },
      async convexQuery(path, args) {
        context.requests.push(`convex:${path} ${JSON.stringify(args)}`);
        const route = routes[`convex:${path}`];
        if (route === undefined) throw new FirmRequestError(path, 404);
        return typeof route === 'function' ? (route as (args: unknown) => unknown)(args) : route;
      },
    },
    emit: (record) => void context.records.push(record),
    progress: (progress) => void context.progressLog.push(progress),
    isSettled: (id) => context.settled.has(id),
    settle: (id) => void context.settled.add(id),
    identify: (firmLogin) => void context.logins.push(firmLogin),
  };
  return context;
}

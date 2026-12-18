import { FirmRequestError, SessionExpiredError, UnexpectedResponseError } from '../contract/errors';
import type { FirmClient, QueryParams } from '../contract/firm-client';
import type { Pace } from '../contract/firm-meta';
import { createPacer, systemClock, type Clock } from './pacer';
import { safePace } from './safe-pace';
import type { Transport, TransportRequest } from './transport';

const DEFAULT_MAX_ATTEMPTS = 4;
const FAULT_BACKOFF_MS = 2000;
// A limit is usually counted over a minute, so a retry any sooner is refused again and still counted.
const REFUSAL_PAUSE_MS = 60_000;
// The third refusal in a row ends the sync. What it has read is kept, and the next sync carries on from there.
const MAX_REFUSALS = 3;
// A firm asking for longer than this is not worth holding the tab open for.
const MAX_ASKED_WAIT_MS = 60_000;
const JITTER_MS = 1000;

const FORBIDDEN = 403;
const REFUSALS: readonly number[] = [429, 503, FORBIDDEN];

// Status 0 is a request the browser could not complete at all.
const isFault = (status: number) => status === 0 || status === 408 || status >= 500;

function withQuery(url: string, query?: QueryParams): string {
  if (!query) return url;
  const target = new URL(url);
  for (const [key, value] of Object.entries(query)) target.searchParams.set(key, String(value));
  return target.toString();
}

export interface FirmClientOptions {
  transport: Transport;
  pace: Pace;
  signal: AbortSignal;
  clock?: Clock;
  /** 0 to 1, spreading waits so retries do not land on a round second. */
  random?: () => number;
}

export function createFirmClient(options: FirmClientOptions): FirmClient {
  const { transport, signal, clock = systemClock, random = Math.random } = options;
  const pace = safePace(options.pace);
  const paced = createPacer(pace, clock);
  const maxAttempts = pace.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  let answered = 0;
  let refusals = 0;

  // Before anything has been read, a 403 is a missing login. After that it is the firm asking us to stop.
  const isRefusal = (status: number) => REFUSALS.includes(status) && (status !== FORBIDDEN || answered > 0);

  function refusalWait(asked: number | null | undefined): number | null {
    refusals += 1;
    if (refusals >= MAX_REFUSALS || (asked ?? 0) > MAX_ASKED_WAIT_MS) return null;
    return Math.max(REFUSAL_PAUSE_MS * 2 ** (refusals - 1), asked ?? 0) + random() * JITTER_MS;
  }

  async function attempt(request: TransportRequest): Promise<unknown> {
    const url = request.type === 'convex-query' ? request.path : request.url;
    for (let tries = 1; ; tries += 1) {
      signal.throwIfAborted();
      const { status, body, retryAfterMs } = await paced(() => transport(request));
      if (status >= 200 && status < 300) {
        answered += 1;
        refusals = 0;
        return body;
      }
      const wait = isRefusal(status)
        ? refusalWait(retryAfterMs)
        : isFault(status)
          ? FAULT_BACKOFF_MS * 2 ** (tries - 1)
          : null;
      if (wait === null || tries >= maxAttempts) {
        if (status === 401 || status === FORBIDDEN) throw new SessionExpiredError();
        throw new FirmRequestError(url, status);
      }
      await clock.sleep(wait);
    }
  }

  return {
    getJson: (url, query) => attempt({ type: 'get', url: withQuery(url, query) }),
    getFlight: async (url) => {
      const body = await attempt({ type: 'get-flight', url });
      if (typeof body !== 'string') throw new UnexpectedResponseError('page');
      return body;
    },
    readByPost: (url, filter) => attempt({ type: 'post-read', url, filter }),
    convexQuery: (path, args) => attempt({ type: 'convex-query', path, args }),
  };
}

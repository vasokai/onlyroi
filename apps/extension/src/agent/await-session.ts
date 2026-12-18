import type { Transport } from '@onlyroi/importers/runtime';
import { NO_SESSION_STATUS } from '../messaging/bridge-protocol';

const ATTEMPTS = 8;
const INTERVAL_MS = 500;

export class NoSessionError extends Error {}

/** A header-based session exists only once the page has sent a request, so give it a few seconds to. */
export function awaitSession(transport: Transport): Transport {
  return async (request) => {
    for (let attempt = 1; ; attempt += 1) {
      const response = await transport(request);
      if (response.status !== NO_SESSION_STATUS) return response;
      if (attempt === ATTEMPTS) throw new NoSessionError();
      await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
    }
  };
}

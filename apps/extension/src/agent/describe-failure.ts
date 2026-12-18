import { FirmRequestError, UnexpectedResponseError } from '@onlyroi/importers';

/** What went wrong in words a log can carry: the step or the address path, never data or a query. */
export function describeFailure(error: unknown): string {
  if (error instanceof UnexpectedResponseError) return `unexpected response in step "${error.step}"`;
  if (error instanceof FirmRequestError) {
    // A Convex query is named like `payouts:getPayoutContext`, which would also parse as an address.
    const path = /^https?:\/\//.test(error.url) ? new URL(error.url).pathname : error.url.split(' ')[0];
    return `${path} answered ${error.status}`;
  }
  return error instanceof Error ? error.name : 'unknown error';
}

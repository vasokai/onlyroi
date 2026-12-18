import { FirmRequestError, SessionExpiredError, UnexpectedResponseError } from '@onlyroi/importers';
import type { AgentOutcome } from '../messaging/protocol';
import { NoSessionError } from './await-session';

export function outcomeOf(error: unknown): AgentOutcome {
  if (error instanceof NoSessionError) return 'no-session';
  if (error instanceof SessionExpiredError) return 'needs-login';
  if (error instanceof UnexpectedResponseError) return 'importer-broken';
  // An endpoint that is gone means the firm changed its dashboard, not that the user did something wrong.
  if (error instanceof FirmRequestError && (error.status === 404 || error.status === 410)) return 'importer-broken';
  return 'failed';
}

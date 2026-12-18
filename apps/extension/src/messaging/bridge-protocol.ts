import type { SessionStrategy } from '@onlyroi/importers';
import type { TransportRequest, TransportResponse } from '@onlyroi/importers/runtime';

// Bumped whenever the bridge learns something new. A tab left open across an extension update still holds
// the previous bridge; with the version in the message names it stays silent and the new one is installed.
export const BRIDGE_VERSION = 3;
export const BRIDGE_REQUEST = `onlyroi:bridge-request:${BRIDGE_VERSION}`;
export const BRIDGE_RESPONSE = `onlyroi:bridge-response:${BRIDGE_VERSION}`;

/** Status the bridge answers with when it has no session to send; never a real HTTP status. */
export const NO_SESSION_STATUS = -1;

export interface BridgeRequest {
  kind: typeof BRIDGE_REQUEST;
  id: string;
  session: SessionStrategy;
  request: TransportRequest;
}

export interface BridgeResponse {
  kind: typeof BRIDGE_RESPONSE;
  id: string;
  response: TransportResponse;
}

function hasKind(value: unknown, kind: string): boolean {
  return typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === kind;
}

export const isBridgeRequest = (value: unknown): value is BridgeRequest => hasKind(value, BRIDGE_REQUEST);
export const isBridgeResponse = (value: unknown): value is BridgeResponse => hasKind(value, BRIDGE_RESPONSE);

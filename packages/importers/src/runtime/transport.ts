import type { JsonObject } from '../contract/json';

export type TransportRequest =
  | { type: 'get'; url: string }
  | { type: 'get-flight'; url: string }
  | { type: 'post-read'; url: string; filter: JsonObject }
  | { type: 'convex-query'; path: string; args: JsonObject };

export interface TransportResponse {
  status: number;
  body: unknown;
  /** How long the firm asked to be left alone, when it said so with a refusal. */
  retryAfterMs?: number | null;
}

/** Performs one read with the user's own session. Implemented inside the firm's page by the extension. */
export type Transport = (request: TransportRequest) => Promise<TransportResponse>;

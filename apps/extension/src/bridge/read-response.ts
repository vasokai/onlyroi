import type { TransportResponse } from '@onlyroi/importers/runtime';
import { retryAfterMs } from './retry-after';

export async function readResponse(response: Response): Promise<TransportResponse> {
  const text = await response.text();
  const reply = { status: response.status, retryAfterMs: retryAfterMs(response) };
  try {
    return { ...reply, body: text === '' ? null : JSON.parse(text) };
  } catch {
    return { ...reply, body: null };
  }
}

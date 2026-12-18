import type { CollectContext } from '../contract/collect-context';
import type { JsonValue } from '../contract/json';
import { toText } from './values';

/** Reports the firm's id for the trader when a response carries one; numbers and strings become the same text. */
export function identifyFrom(context: CollectContext, value: JsonValue | undefined) {
  const firmLogin = toText(value);
  if (firmLogin !== null) context.identify(firmLogin);
}

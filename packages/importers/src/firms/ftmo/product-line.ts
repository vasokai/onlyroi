import type { JsonValue } from '../../contract/json';

// FTMO's own wording on its overview: a `two_step` account is headed "2-Step".
const LINES: Record<string, string> = { two_step: '2-Step', one_step: '1-Step' };

/** What kind of challenge an account belongs to, as the account itself says it. Empty when it does not. */
export function productLineName(line: JsonValue | undefined): string {
  if (typeof line !== 'string' || line === '') return '';
  // A line not listed here: the firm's key, read as words.
  return LINES[line] ?? line.replaceAll('_', ' ');
}

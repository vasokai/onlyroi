import { CODE_WORD, PERSON_KEY, PERSONAL_KEY, SECRET_KEY } from './patterns';
import { PERSONAL, REMOVED, scrubName, scrubNumber, scrubText, type Place, type ScrubContext } from './scrub-text';

// Enough rows to show every kind there is, without sending a whole history.
const ROWS_PER_KIND = 2;
const ROWS_AT_MOST = 12;
const PLAIN_VALUES_AT_MOST = 8;

type Json = unknown;
const isObject = (value: Json): value is Record<string, Json> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Rows are of one kind when they have the same fields and the same statuses.
function kindOf(row: Json): string {
  if (!isObject(row)) return typeof row;
  return Object.entries(row)
    .map(([key, value]) => (typeof value === 'string' && CODE_WORD.test(value) ? `${key}=${value}` : key))
    .sort()
    .join('|');
}

function sample(rows: readonly Json[]): { rows: Json[]; left: number } {
  if (!rows.some(isObject)) {
    return { rows: rows.slice(0, PLAIN_VALUES_AT_MOST), left: Math.max(0, rows.length - PLAIN_VALUES_AT_MOST) };
  }
  const seen = new Map<string, number>();
  const kept = rows.filter((row) => {
    const kind = kindOf(row);
    const count = seen.get(kind) ?? 0;
    seen.set(kind, count + 1);
    return count < ROWS_PER_KIND;
  });
  const shown = kept.slice(0, ROWS_AT_MOST);
  return { rows: shown, left: rows.length - shown.length };
}

// Data is sometimes sent as text inside data; it is read and scrubbed as what it is.
function embedded(text: string): Json | undefined {
  if (!/^\s*[{[]/.test(text)) return undefined;
  try {
    return JSON.parse(text) as Json;
  } catch {
    return undefined;
  }
}

const TOP: Place = { key: '', aboutPerson: false };

/** Walks whatever a firm sent, leaving its shape and its results and taking out who it is about. */
export function scrubJson(value: Json, context: ScrubContext, place: Place = TOP): Json {
  if (typeof value === 'string') {
    const inner = embedded(value);
    return inner === undefined ? scrubText(value, place, context) : JSON.stringify(scrubJson(inner, context, place));
  }
  if (typeof value === 'number') return scrubNumber(value, place, context);
  if (Array.isArray(value)) {
    const { rows, left } = sample(value);
    const scrubbed = rows.map((row) => scrubJson(row, context, place));
    return left > 0 ? [...scrubbed, `[${left} more like these]`] : scrubbed;
  }
  if (!isObject(value)) return value;
  // An object with a name or an email in it is about a person, so its other text is not trusted either.
  const aboutPerson =
    place.aboutPerson || PERSON_KEY.test(place.key) || Object.keys(value).some((key) => PERSONAL_KEY.test(key));
  return Object.fromEntries(
    Object.entries(value).map(([key, inner], index) => {
      const name = scrubName(key, context);
      // Two fields hidden in one object still need names of their own.
      const shown = name === PERSONAL ? `${PERSONAL} ${index + 1}` : name;
      if (SECRET_KEY.test(key)) return [shown, inner === null ? null : REMOVED];
      return [shown, scrubJson(inner, context, { key, aboutPerson: aboutPerson || PERSONAL_KEY.test(key) })];
    }),
  );
}

import {
  CODE_WORD,
  CONSTANT,
  DATE,
  DECIMAL,
  EMAIL,
  FIGURE_KEY,
  GRAPHQL,
  IP_ADDRESS,
  LABEL,
  PERSONAL_KEY,
  PHONE,
  QUOTED,
  SECRET_KEY,
  TIME_KEY,
  TOKEN,
  URL_LIKE,
  UUID,
} from './patterns';
import type { Pseudonyms } from './pseudonyms';

export interface ScrubContext {
  names: Pseudonyms;
  /** The trader's own name and email, in lower case, found anywhere in what was recorded. */
  personal: readonly string[];
  /** What the trader chose to hide after reading the file. */
  hidden: ReadonlySet<string>;
  /** Every label left readable, counted, for the trader to look over. */
  kept: Map<string, number>;
}

/** Where a value sits: under which field, and whether that is inside something about a person. */
export interface Place {
  key: string;
  aboutPerson: boolean;
}

export const REMOVED = '[removed]';
export const PERSONAL = '[personal]';
export const HIDDEN = '[hidden]';

// Anything shorter is a count, a page or a percentage.
const SHORTEST_ID = 5;

// Seconds or milliseconds since 1970, for any date from 2001 to 2039.
const isEpoch = (value: number) =>
  (value >= 1_000_000_000 && value < 2_200_000_000) || (value >= 1_000_000_000_000 && value < 2_200_000_000_000);

// A long number is taken for an id unless its field says it is a time or a figure.
const isFigure = (value: number, key: string) => (TIME_KEY.test(key) && isEpoch(value)) || FIGURE_KEY.test(key);

const looksLikeId = (value: string) =>
  UUID.test(value) || (!/\s/.test(value) && value.length >= 10 && /\d/.test(value)) || /\d{5,}/.test(value);

const namesTrader = (value: string, context: ScrubContext) => {
  const lower = value.toLowerCase();
  return EMAIL.test(value) || context.personal.some((word) => lower.includes(word));
};

function keep(value: string, context: ScrubContext): string {
  context.kept.set(value, (context.kept.get(value) ?? 0) + 1);
  return value;
}

export function scrubNumber(value: number, place: Place, context: ScrubContext): number {
  if (!Number.isInteger(value) || Math.abs(value) < 10 ** (SHORTEST_ID - 1) || isFigure(value, place.key)) return value;
  return Number(context.names.of(String(Math.abs(value)))) * Math.sign(value);
}

/** A field's own name is left alone unless it is itself an id, an email or the trader's name. */
export function scrubName(name: string, context: ScrubContext): string {
  if (namesTrader(name, context)) return PERSONAL;
  return /\d{5,}/.test(name) || UUID.test(name) || TOKEN.test(name) ? context.names.of(name) : name;
}

function scrubSegment(part: string, context: ScrubContext): string {
  let plain = part;
  try {
    plain = decodeURIComponent(part);
  } catch {
    // A segment that does not decode is judged as written.
  }
  if (namesTrader(plain, context)) return PERSONAL;
  return looksLikeId(plain) || TOKEN.test(plain) ? context.names.of(plain) : part;
}

export function scrubUrl(value: string, context: ScrubContext): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return `[text ${value.length}]`;
  }
  const path = url.pathname
    .split('/')
    .map((part) => scrubSegment(part, context))
    .join('/');
  const query = [...url.searchParams]
    .map(([name, text]) => `${scrubName(name, context)}=${scrubText(text, { key: name, aboutPerson: false }, context)}`)
    .join('&');
  return `${url.origin}${path}${query ? `?${query}` : ''}`;
}

/**
 * What is left of one piece of text. Dates, amounts, statuses and plan names stay, because an importer is written
 * from them; anything that names the trader or could sign in as them goes; an id gets a made-up twin.
 */
export function scrubText(value: string, place: Place, context: ScrubContext): string {
  if (value === '') return value;
  if (SECRET_KEY.test(place.key)) return REMOVED;
  if (PERSONAL_KEY.test(place.key)) return PERSONAL;
  if (context.hidden.has(value)) return HIDDEN;
  if (namesTrader(value, context)) return PERSONAL;
  if (TOKEN.test(value)) return REMOVED;
  // About a person, only a status in capitals is kept: a date there may be a birthday.
  if (place.aboutPerson) return CONSTANT.test(value) ? keep(value, context) : PERSONAL;
  if (IP_ADDRESS.test(value)) return PERSONAL;
  if (DATE.test(value)) return value;
  if (DECIMAL.test(value)) {
    const whole = value.replace(/^-/, '').split('.')[0] ?? '';
    const figure = value.includes('.') || whole.length < SHORTEST_ID || isFigure(Number(value), place.key);
    return figure ? value : context.names.of(value);
  }
  if (PHONE.test(value) && value.replace(/\D/g, '').length >= 8) return PERSONAL;
  if (URL_LIKE.test(value)) return scrubUrl(value, context);
  if (looksLikeId(value)) return context.names.of(value);
  // What a GraphQL request asks for shows the firm's shape; what was typed into it does not.
  if (place.key === 'query' && GRAPHQL.test(value)) return value.replace(QUOTED, '"…"');
  if (!LABEL.test(value)) return `[text ${value.length}]`;
  // A bare `name` may be a plan or a person: a plan's has a size in it or reads as code.
  if (/^name$/i.test(place.key) && !/\d/.test(value) && !CODE_WORD.test(value)) return PERSONAL;
  return keep(value, context);
}

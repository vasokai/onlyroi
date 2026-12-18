import type { Exchange, KeptText, RawRecording, Recording, ScrubbedExchange, StorageNote } from '../types';
import { personalWords } from './personal-words';
import { createPseudonyms } from './pseudonyms';
import { scrubJson } from './scrub-json';
import { EMAIL } from './patterns';
import { PERSONAL, scrubName, scrubUrl, type ScrubContext } from './scrub-text';

function parsed(text: string | null): unknown {
  if (text === null || text.trim() === '') return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

// Only what reads as data is kept. A page of HTML or a script is noted by its size and left behind.
function bodyOf(text: string | null, context: ScrubContext): unknown {
  if (text === null) return null;
  const data = parsed(text);
  return data === undefined ? `[not data: ${text.length} characters]` : scrubJson(data, context);
}

function scrubExchange(exchange: Exchange, context: ScrubContext): ScrubbedExchange {
  const scrubbed: ScrubbedExchange = {
    kind: exchange.kind,
    method: exchange.method,
    url: scrubUrl(exchange.url, context),
    requestHeaders: exchange.requestHeaders,
    authScheme: exchange.authScheme,
    requestBody: bodyOf(exchange.requestBody, context),
    status: exchange.status,
    contentType: exchange.contentType,
    body: bodyOf(exchange.body, context),
  };
  if (exchange.kind === 'socket') {
    scrubbed.messages = exchange.messages.map(({ sent, text }) => ({ sent, data: bodyOf(text, context) }));
  }
  return scrubbed;
}

const EVERY_EMAIL = new RegExp(EMAIL.source, 'g');
const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A storage entry is often named after the trader or their account, so its name is scrubbed part by part.
function scrubStorageName(name: string, context: ScrubContext): string {
  const withoutTrader = context.personal.reduce(
    (text, word) => text.replace(new RegExp(escaped(word), 'gi'), PERSONAL),
    name.replace(EVERY_EMAIL, PERSONAL),
  );
  return withoutTrader
    .split(/([.:/|])/)
    .map((part) => scrubName(part, context))
    .join('');
}

const scrubNote = (note: StorageNote, context: ScrubContext): StorageNote => ({
  ...note,
  key: scrubStorageName(note.key, context),
  fields: note.fields.map((field) => scrubStorageName(field, context)),
});

const originOf = (url: string) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

export interface Scrubbed {
  recording: Recording;
  kept: KeptText[];
}

/**
 * Turns what was captured into the file that is sent. Run again with `hidden` when the trader hides a word:
 * the made-up ids come out the same, since they are dealt in the order the recording is read.
 */
export function scrubRecording(raw: RawRecording, hidden: ReadonlySet<string> = new Set()): Scrubbed {
  const texts = raw.exchanges.flatMap((exchange) => [
    exchange.body,
    exchange.requestBody,
    ...exchange.messages.map((message) => message.text),
  ]);
  const context: ScrubContext = {
    names: createPseudonyms(),
    personal: personalWords(texts.map(parsed)),
    hidden,
    kept: new Map(),
  };
  const exchanges = raw.exchanges.map((exchange) => scrubExchange(exchange, context));
  const sites = [
    ...new Set(raw.exchanges.map((exchange) => originOf(exchange.url)).filter((origin) => origin !== null)),
  ];
  return {
    recording: {
      tool: 'only-roi-recorder',
      version: 1,
      sites,
      exchanges,
      storage: raw.storage.map((note) => scrubNote(note, context)),
    },
    kept: [...context.kept].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value)),
  };
}

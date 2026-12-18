import { TOKEN } from '../scrub/patterns';
import type { Exchange, StorageNote } from '../types';
import { RECORDER_EVENT, type Captured, type RecorderEvent } from './protocol';

// A history is sampled later, so a body need not be whole; this is enough for any list a dashboard loads at once.
const BODY_AT_MOST = 1_500_000;
const MESSAGES_PER_SOCKET = 40;
// Pictures, fonts, styles, scripts and pages hold no results.
const NOT_DATA = /^(image|font|video|audio)\/|css|javascript|html|wasm|octet-stream/i;
const SCHEME = /^(bearer|basic|token|jwt|digest)\b/i;

const report = (captured: Captured) => {
  const event: RecorderEvent = { kind: RECORDER_EVENT, captured };
  window.postMessage(event, window.location.origin);
};

const absolute = (url: string) => new URL(url, window.location.href).href;
const clip = (text: string) => text.slice(0, BODY_AT_MOST);

// Only the names are read, and of the authorization header only its first word.
function describe(headers: Headers): Pick<Exchange, 'requestHeaders' | 'authScheme'> {
  const scheme = SCHEME.exec(headers.get('authorization') ?? '')?.[1];
  return { requestHeaders: [...headers.keys()], authScheme: scheme ?? (headers.has('authorization') ? 'other' : null) };
}

function recordFetch() {
  const original = window.fetch;
  window.fetch = async function recordedFetch(input, init) {
    const response = await original.call(this, input, init);
    try {
      const request = input instanceof Request ? input : null;
      const headers = new Headers(request?.headers);
      new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
      const contentType = response.headers.get('content-type') ?? '';
      if (!NOT_DATA.test(contentType)) {
        const copy = response.clone();
        void copy.text().then((body) =>
          report({
            what: 'exchange',
            exchange: {
              kind: 'http',
              method: (init?.method ?? request?.method ?? 'GET').toUpperCase(),
              url: absolute(request ? request.url : String(input)),
              ...describe(headers),
              requestBody: typeof init?.body === 'string' ? clip(init.body) : null,
              status: response.status,
              contentType,
              body: clip(body),
              messages: [],
            },
          }),
        );
      }
    } catch {
      // Recording must never break the page's own request.
    }
    return response;
  };
}

function recordXhr() {
  const sent = new WeakMap<XMLHttpRequest, { method: string; url: string; headers: Headers; body: string | null }>();
  const { open, setRequestHeader, send } = XMLHttpRequest.prototype;
  XMLHttpRequest.prototype.open = function recordedOpen(this: XMLHttpRequest, ...args: unknown[]) {
    sent.set(this, { method: String(args[0]).toUpperCase(), url: String(args[1]), headers: new Headers(), body: null });
    return Reflect.apply(open, this, args);
  } as typeof open;
  XMLHttpRequest.prototype.setRequestHeader = function recordedHeader(name, value) {
    try {
      sent.get(this)?.headers.set(name, value);
    } catch {
      // A header the browser refuses is the page's own affair.
    }
    return setRequestHeader.call(this, name, value);
  };
  XMLHttpRequest.prototype.send = function recordedSend(body) {
    const request = sent.get(this);
    if (request) {
      request.body = typeof body === 'string' ? clip(body) : null;
      this.addEventListener('loadend', () => {
        try {
          const contentType = this.getResponseHeader('content-type') ?? '';
          if (NOT_DATA.test(contentType)) return;
          const text =
            this.responseType === '' || this.responseType === 'text'
              ? this.responseText
              : this.responseType === 'json'
                ? JSON.stringify(this.response)
                : null;
          report({
            what: 'exchange',
            exchange: {
              kind: 'http',
              method: request.method,
              url: absolute(request.url),
              ...describe(request.headers),
              requestBody: request.body,
              status: this.status,
              contentType,
              body: text === null ? null : clip(text),
              messages: [],
            },
          });
        } catch {
          // As above.
        }
      });
    }
    return send.call(this, body);
  };
}

function recordSockets() {
  const Original = window.WebSocket;
  window.WebSocket = new Proxy(Original, {
    construct(target, args: ConstructorParameters<typeof WebSocket>) {
      const socket = new target(...args);
      let left = MESSAGES_PER_SOCKET;
      const note = (isSent: boolean, data: unknown) => {
        if (left <= 0 || typeof data !== 'string') return;
        left -= 1;
        report({ what: 'socket', url: socket.url, message: { sent: isSent, text: clip(data) } });
      };
      socket.addEventListener('message', (event) => note(false, event.data));
      const { send } = socket;
      socket.send = function recordedSend(data) {
        note(true, data);
        return send.call(this, data);
      };
      return socket;
    },
  });
}

function fieldsOf(value: string): string[] | null {
  try {
    const data: unknown = JSON.parse(value);
    return typeof data === 'object' && data !== null && !Array.isArray(data) ? Object.keys(data) : null;
  } catch {
    return null;
  }
}

// Where a firm keeps its session is worth knowing; what the session is, is not.
function storageNotes(area: StorageNote['area'], store: Storage): StorageNote[] {
  return Object.keys(store).map((key) => {
    const value = store.getItem(key) ?? '';
    const fields = fieldsOf(value);
    const kind = fields ? 'json' : TOKEN.test(value) ? 'token' : 'text';
    return { area, key, kind, length: value.length, fields: fields ?? [] };
  });
}

function reportStorage() {
  try {
    report({
      what: 'storage',
      notes: [...storageNotes('local', window.localStorage), ...storageNotes('session', window.sessionStorage)],
    });
  } catch {
    // A page that forbids storage has none to note.
  }
}

declare global {
  interface Window {
    __onlyRoiRecorder?: true;
  }
}

/** Runs in the firm's own page while a recording is under way, and reports what the page loads. */
export function installPageRecorder() {
  if (window.__onlyRoiRecorder) return;
  window.__onlyRoiRecorder = true;
  recordFetch();
  recordXhr();
  recordSockets();
  window.addEventListener('load', () => window.setTimeout(reportStorage, 2000));
}

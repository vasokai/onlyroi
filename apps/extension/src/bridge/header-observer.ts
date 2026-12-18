import type { HeaderPreference } from '@onlyroi/importers';
import { chooseHeader } from './header-choice';

// Enough to hold a login-wide token among the account-scoped ones a page switches between.
const KEPT_VALUES = 8;
const seen = new Map<string, Map<string, string[]>>();

function remember(url: string, name: string, value: string) {
  let origin: string;
  try {
    origin = new URL(url, window.location.href).origin;
  } catch {
    return;
  }
  const headers = seen.get(origin) ?? new Map<string, string[]>();
  const key = name.toLowerCase();
  const values = (headers.get(key) ?? []).filter((known) => known !== value);
  headers.set(key, [...values, value].slice(-KEPT_VALUES));
  seen.set(origin, headers);
}

function rememberAll(url: string, headers: HeadersInit | undefined) {
  if (!headers) return;
  new Headers(headers).forEach((value, name) => remember(url, name, value));
}

function observeFetch() {
  const original = window.fetch;
  window.fetch = function observedFetch(input, init) {
    try {
      const request = input instanceof Request ? input : null;
      const url = request ? request.url : String(input);
      if (request) rememberAll(url, request.headers);
      rememberAll(url, init?.headers);
    } catch {
      // Observation must never break the page's own request.
    }
    return original.call(this, input, init);
  };
}

function observeXhr() {
  const urls = new WeakMap<XMLHttpRequest, string>();
  const { open, setRequestHeader } = XMLHttpRequest.prototype;
  XMLHttpRequest.prototype.open = function observedOpen(this: XMLHttpRequest, ...args: unknown[]) {
    urls.set(this, String(args[1]));
    return Reflect.apply(open, this, args);
  } as typeof open;
  XMLHttpRequest.prototype.setRequestHeader = function observedSetRequestHeader(name, value) {
    const url = urls.get(this);
    if (url) remember(url, name, value);
    return setRequestHeader.call(this, name, value);
  };
}

/** Remembers, in page memory only, the headers the page itself sends, so the same session can be reused. */
export function observeRequestHeaders() {
  observeFetch();
  observeXhr();
}

export function observedHeader(origin: string, name: string, prefer?: HeaderPreference): string | undefined {
  return chooseHeader(seen.get(origin)?.get(name.toLowerCase()) ?? [], prefer);
}

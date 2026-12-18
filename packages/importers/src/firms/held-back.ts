type Env = Record<string, string | undefined>;
// The bundler fills the first in; the second is for where the build's own config reads the list, in Node.
const FLAG =
  (import.meta as ImportMeta & { env?: Env }).env?.VITE_PREVIEW_FIRMS ??
  (globalThis as { process?: { env?: Env } }).process?.env?.VITE_PREVIEW_FIRMS;

/** A test build offers the unreleased firms as well, so they stay under test. */
export const OFFERS_UNRELEASED = FLAG === 'true';

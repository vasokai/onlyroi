import type { SessionStrategy } from '@onlyroi/importers';
import { observedHeader } from './header-observer';
import { storedToken } from './stored-token';

const ACCEPT = { Accept: 'application/json' };

/** Builds the request the way the firm's own page would; undefined when there is no session to send. */
export function requestInit(session: SessionStrategy): RequestInit | undefined {
  switch (session.kind) {
    case 'cookie':
      return { credentials: 'include', headers: ACCEPT };
    case 'stored-bearer': {
      const token = storedToken(session.storageKey, session.field);
      if (!token) return undefined;
      return {
        credentials: session.withCredentials ? 'include' : 'omit',
        headers: { ...ACCEPT, Authorization: `Bearer ${token}` },
      };
    }
    case 'observed-header': {
      const value = observedHeader(session.apiOrigin, session.header, session.prefer);
      if (!value) return undefined;
      return {
        credentials: session.withCredentials ? 'include' : 'omit',
        headers: { ...ACCEPT, [session.header]: value },
      };
    }
    case 'convex':
      return undefined;
  }
}

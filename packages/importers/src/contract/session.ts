interface HeaderSession {
  apiOrigin: string;
  /** Send cookies along with the header. Off unless the firm's own requests do it. */
  withCredentials?: boolean;
}

/** Which of the values the page has sent to use, when it sends more than one. Latest wins otherwise. */
export interface HeaderPreference {
  /** A JWT whose payload lacks this claim, such as a login-wide token among account-scoped ones. */
  jwtWithoutClaim: string;
}

export type SessionStrategy =
  | { kind: 'cookie' }
  | ({ kind: 'stored-bearer'; storageKey: string; field: string } & HeaderSession)
  | ({ kind: 'observed-header'; header: string; prefer?: HeaderPreference } & HeaderSession)
  | { kind: 'convex'; tokenUrl: string };

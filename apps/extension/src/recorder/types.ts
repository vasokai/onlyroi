/** One message on a live connection, as the page sent or received it. */
export interface SocketMessage {
  sent: boolean;
  text: string;
}

/** One thing the page loaded while recording, exactly as it was. It is held in memory only, and never saved. */
export interface Exchange {
  kind: 'http' | 'socket';
  method: string;
  url: string;
  /** The names of the headers the page sent. Their values are never read. */
  requestHeaders: string[];
  /** How the request was signed, by the first word of its authorization header: `Bearer`, `Basic`, or none. */
  authScheme: string | null;
  requestBody: string | null;
  status: number;
  contentType: string;
  body: string | null;
  messages: SocketMessage[];
}

/** What a storage entry holds, without its value. */
export interface StorageNote {
  area: 'local' | 'session';
  key: string;
  kind: 'token' | 'json' | 'text';
  length: number;
  /** The names inside a JSON value, since a firm often keeps its session under one of them. */
  fields: string[];
}

export interface RawRecording {
  exchanges: Exchange[];
  storage: StorageNote[];
}

export interface ScrubbedExchange {
  kind: Exchange['kind'];
  method: string;
  url: string;
  requestHeaders: string[];
  authScheme: string | null;
  requestBody: unknown;
  status: number;
  contentType: string;
  body: unknown;
  messages?: { sent: boolean; data: unknown }[];
}

/** The file a trader sends: what their firm's pages load, with everything personal or secret taken out. */
export interface Recording {
  tool: 'only-roi-recorder';
  version: 1;
  sites: string[];
  exchanges: ScrubbedExchange[];
  storage: StorageNote[];
}

/** A word or label left readable in the file, and how often it appears, for the trader to look over. */
export interface KeptText {
  value: string;
  count: number;
}

import type { JsonObject } from './json';

export type QueryParams = Record<string, string | number | boolean>;

export interface FirmClient {
  getJson(url: string, query?: QueryParams): Promise<unknown>;
  /**
   * A list the firm serves from a POST whose body is only a filter. Only for an address and body the firm's
   * own page was observed sending to load that list; never for anything that could change something.
   */
  readByPost(url: string, filter: JsonObject): Promise<unknown>;
  /**
   * The server-component payload of a Next.js page (`rsc: 1`), as text. For a dashboard that renders its data
   * into the page instead of serving it from an API; the importer picks the props out with `flightProps`.
   */
  getFlight(url: string): Promise<string>;
  /** Runs one Convex query function as the signed-in user. Only firms whose session is `convex` may call it. */
  convexQuery(path: string, args: JsonObject): Promise<unknown>;
}

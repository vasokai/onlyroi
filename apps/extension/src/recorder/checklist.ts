import type { Exchange } from './types';

/** How many of the page's requests look like each thing an importer is written from. */
export interface Checklist {
  requests: number;
  accounts: number;
  purchases: number;
  trades: number;
  payouts: number;
  /** A list was asked for a second page, which shows how the firm splits a long history. */
  secondPage: boolean;
}

const ABOUT = {
  accounts: /account|challenge|evaluation|program|portfolio/i,
  purchases: /purchase|payment|billing|invoice|checkout|subscription/i,
  trades:
    /trades?(?![a-z])|trading[-_]?(history|activity)|positions?(?![a-z])|fills?(?![a-z])|deals?(?![a-z])|executions?|closed[-_]?orders?/i,
  payouts: /payout|withdraw/i,
} as const;

// A firm names what it sends in the address or, with GraphQL, in what is asked for.
const subjectOf = (exchange: Exchange) => `${exchange.url} ${exchange.requestBody?.slice(0, 2000) ?? ''}`;

const withoutQuery = (url: string) => url.split('?')[0] ?? url;

export function checklistOf(exchanges: readonly Exchange[]): Checklist {
  const answered = exchanges.filter(
    (exchange) => exchange.kind === 'http' && exchange.status >= 200 && exchange.status < 300,
  );
  const count = (about: RegExp) => answered.filter((exchange) => about.test(subjectOf(exchange))).length;
  const asks = new Map<string, Set<string>>();
  for (const exchange of answered) {
    const address = withoutQuery(exchange.url);
    asks.set(address, (asks.get(address) ?? new Set()).add(`${exchange.url} ${exchange.requestBody ?? ''}`));
  }
  return {
    requests: answered.length,
    accounts: count(ABOUT.accounts),
    purchases: count(ABOUT.purchases),
    trades: count(ABOUT.trades),
    payouts: count(ABOUT.payouts),
    secondPage: [...asks.values()].some((ways) => ways.size > 1),
  };
}

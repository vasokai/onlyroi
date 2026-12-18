import type { Account, Trade } from '@onlyroi/core';

const HOUR_MS = 3_600_000;
const COUNT = 127;

// What the sample trader takes, with a price to open near and what one point is worth.
const MARKETS = [
  { symbol: 'NAS100', price: 21_480, step: 0.25, pointValue: 20 },
  { symbol: 'US500', price: 5_940, step: 0.25, pointValue: 50 },
  { symbol: 'XAUUSD', price: 2_655, step: 0.1, pointValue: 100 },
  { symbol: 'USOIL', price: 70.4, step: 0.01, pointValue: 1000 },
] as const;

// The same numbers on every run, so the pictures taken of the sample never change.
function sequence(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

type Started = Account & { startedAt: string };
const hasStarted = (account: Account): account is Started => account.startedAt !== null;

const rounded = (value: number, step: number) => Number((Math.round(value / step) * step).toFixed(2));

/** A made-up trade history spread over the sample's accounts, more of it won than lost. */
export function sampleTrades(every: readonly Account[]): Trade[] {
  const accounts = every.filter(hasStarted);
  const next = sequence(20_261_002);
  return Array.from({ length: COUNT }, (_, index) => {
    const account = accounts[index % accounts.length] as Started;
    const market = MARKETS[Math.floor(next() * MARKETS.length)] as (typeof MARKETS)[number];
    const side = next() < 0.55 ? 'buy' : 'sell';
    const won = next() < 0.58;
    const quantity = 1 + Math.floor(next() * 3);
    // Winners run further than losers are allowed to.
    const points = rounded(market.price * (won ? 0.0003 + next() * 0.0006 : 0.0002 + next() * 0.0003), market.step);
    const openPrice = rounded(market.price * (0.985 + next() * 0.03), market.step);
    const gain = (side === 'buy') === won ? points : -points;
    const opened =
      Date.parse(account.startedAt) + Math.floor(index / accounts.length) * 26 * HOUR_MS + next() * 4 * HOUR_MS;
    return {
      id: `sample-trade-${index}`,
      firm: account.firm,
      accountId: account.id,
      ticket: String(88_104_200 + index * 13),
      symbol: market.symbol,
      side,
      quantity,
      openedAt: new Date(opened).toISOString(),
      openPrice,
      closedAt: new Date(opened + (0.2 + next() * 2.5) * HOUR_MS).toISOString(),
      closePrice: rounded(openPrice + gain, market.step),
      stopLoss: null,
      takeProfit: null,
      pnl: Number(((won ? points : -points) * market.pointValue * quantity).toFixed(2)),
    };
  });
}

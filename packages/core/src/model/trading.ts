/** How long a trader holds a position, from seconds to weeks. */
export const TRADER_STYLES = ['scalper', 'intraday', 'swing', 'position'] as const;
export type TraderStyle = (typeof TRADER_STYLES)[number];

/** The schools of analysis a trader may name as their own. */
export const TRADING_METHODS = [
  'ict',
  'smc',
  'supply-demand',
  'price-action',
  'order-flow',
  'malaysian-snr',
  'wyckoff',
  'elliott-wave',
  'automated',
  'indicators',
  'news',
] as const;
export type TradingMethod = (typeof TRADING_METHODS)[number];

// A profile shows them as a short row of marks; more would stop reading as a description.
export const MAX_METHODS = 4;

import type { TradeGrouping, TradeStats } from '@onlyroi/core';

export interface TradeGroup {
  key: string;
  stats: TradeStats;
}

/** Symbols by what they made, then by what they lost, largest first. Days and hours keep their own order. */
export function orderGroups(groups: readonly TradeGroup[], grouping: TradeGrouping): TradeGroup[] {
  if (grouping !== 'symbol') return [...groups];
  const made = groups.filter((group) => group.stats.net >= 0).sort((a, b) => b.stats.net - a.stats.net);
  const lost = groups.filter((group) => group.stats.net < 0).sort((a, b) => a.stats.net - b.stats.net);
  return [...made, ...lost];
}

/** Each group's bar as a share of the largest result either way, so the longest bar is always full. */
export function barShare(net: number, groups: readonly TradeGroup[]): number {
  const largest = Math.max(0, ...groups.map((group) => Math.abs(group.stats.net)));
  return largest === 0 ? 0 : (Math.abs(net) / largest) * 100;
}

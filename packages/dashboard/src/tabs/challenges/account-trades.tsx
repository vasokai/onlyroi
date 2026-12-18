import type { Trade } from '@onlyroi/core';
import { Button, cn, Table, TableScroll, Td, Th } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { formatMinute } from '../../format/date';
import { formatSignedMoney } from '../../format/money';
import { formatDecimal } from '../../format/number';
import { moneyTone } from '../../shared/money-tone';
import { symbolBreakdown } from './symbol-breakdown';

// Twenty rows keep an open stage short; the rest are one click away.
const FIRST = 20;

export function AccountTrades({ account, trades }: { account: string; trades: readonly Trade[] }) {
  const text = COPY.challenges;
  const columns = COPY.trades.columns;
  const [all, setAll] = useState(false);
  const sorted = useMemo(() => trades.toSorted((a, b) => b.openedAt.localeCompare(a.openedAt)), [trades]);
  const symbols = useMemo(() => symbolBreakdown(trades), [trades]);
  if (trades.length === 0) return <p className="text-xs text-ink-dim">{text.noTrades}</p>;
  const shown = all ? sorted : sorted.slice(0, FIRST);
  return (
    <div className="flex flex-col gap-3">
      <ul aria-label={text.symbolsLabel} className="flex flex-wrap gap-1">
        {symbols.map((symbol) => (
          <li key={symbol.symbol} className="flex items-center gap-1.5 rounded bg-white/[0.06] px-2 py-1 text-[11px]">
            <span className="font-medium text-ink">{symbol.symbol}</span>
            <span className="text-ink-dim tabular-nums">{symbol.count}</span>
            <span className={cn('tabular-nums', moneyTone(symbol.net))}>{formatSignedMoney(symbol.net)}</span>
          </li>
        ))}
      </ul>
      <TableScroll label={text.tradesLabel(account)}>
        <Table className="text-xs">
          <thead>
            <tr>
              <Th>{columns.opened}</Th>
              <Th>{columns.symbol}</Th>
              <Th>{columns.side}</Th>
              <Th numeric>{columns.quantity}</Th>
              <Th numeric>{columns.open}</Th>
              <Th numeric>{columns.close}</Th>
              <Th numeric>{columns.result}</Th>
            </tr>
          </thead>
          <tbody>
            {shown.map((trade) => (
              <tr key={trade.id}>
                <Td className="text-ink-muted">{formatMinute(trade.openedAt)}</Td>
                <Td>{trade.symbol}</Td>
                <Td>{COPY.trades.sides[trade.side]}</Td>
                <Td numeric>{formatDecimal(trade.quantity)}</Td>
                <Td numeric>{formatDecimal(trade.openPrice)}</Td>
                <Td numeric>{formatDecimal(trade.closePrice)}</Td>
                <Td numeric className={moneyTone(trade.pnl)}>
                  {formatSignedMoney(trade.pnl)}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableScroll>
      {sorted.length > FIRST && !all ? (
        <Button variant="secondary" size="sm" className="self-start" onClick={() => setAll(true)}>
          {text.showAll(sorted.length)}
        </Button>
      ) : null}
    </div>
  );
}

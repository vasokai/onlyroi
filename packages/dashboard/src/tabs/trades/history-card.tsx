import type { Trade } from '@onlyroi/core';
import { Card, CardBody, CardHeader, Table, TableScroll, Td, Th } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { formatMinute } from '../../format/date';
import { formatDecimal } from '../../format/number';
import { useFirmName } from '../../shared/firm-names';
import { ResultMoney } from '../../shared/result-money';
import { Pager } from './pager';
import { SideMark } from './side-mark';

const PAGE_SIZE = 50;

interface HistoryCardProps {
  trades: readonly Trade[];
  accountNumbers: ReadonlyMap<string, string>;
}

export function HistoryCard({ trades, accountNumbers }: HistoryCardProps) {
  const text = COPY.trades;
  const columns = text.columns;
  const firmName = useFirmName();
  const [requested, setPage] = useState(1);
  const sorted = useMemo(() => [...trades].sort((a, b) => b.openedAt.localeCompare(a.openedAt)), [trades]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(requested, pages);
  const rows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <Card>
      <CardHeader title={text.historyTitle} />
      <CardBody>
        <TableScroll label={text.historyTitle}>
          <Table>
            <thead>
              <tr>
                <Th>{columns.opened}</Th>
                <Th>{columns.account}</Th>
                <Th>{columns.symbol}</Th>
                <Th>{columns.side}</Th>
                <Th numeric>{columns.quantity}</Th>
                <Th numeric>{columns.open}</Th>
                <Th numeric>{columns.close}</Th>
                <Th numeric>{columns.result}</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((trade) => (
                <tr key={trade.id}>
                  <Td>{formatMinute(trade.openedAt)}</Td>
                  <Td>
                    <span className="block tabular-nums">{accountNumbers.get(trade.accountId) ?? COPY.none}</span>
                    <span className="block text-[11px] text-ink-muted">{firmName(trade.firm)}</span>
                  </Td>
                  <Td>{trade.symbol}</Td>
                  <Td>
                    <SideMark side={trade.side} />
                  </Td>
                  <Td numeric>{formatDecimal(trade.quantity)}</Td>
                  <Td numeric>{formatDecimal(trade.openPrice)}</Td>
                  <Td numeric>{formatDecimal(trade.closePrice)}</Td>
                  <Td numeric>
                    <ResultMoney value={trade.pnl} signed />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
        <Pager page={page} pages={pages} onChange={setPage} />
      </CardBody>
    </Card>
  );
}

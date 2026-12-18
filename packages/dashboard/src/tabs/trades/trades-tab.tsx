import { averageR, summarizeTrades, type Dataset } from '@onlyroi/core';
import { useMemo } from 'react';
import { GroupCard } from './group-card';
import { HistoryCard } from './history-card';
import { TradeHeadline } from './trade-headline';

export function TradesTab({ dataset }: { dataset: Dataset }) {
  const stats = useMemo(() => summarizeTrades(dataset.trades), [dataset.trades]);
  const meanR = useMemo(() => averageR(dataset.trades), [dataset.trades]);
  const accountNumbers = useMemo(
    () => new Map(dataset.accounts.map((account) => [account.id, account.externalId])),
    [dataset.accounts],
  );
  return (
    <div className="@container/page flex flex-col gap-4">
      <TradeHeadline stats={stats} averageR={meanR} />
      <div className="grid items-start gap-4 @[72rem]/page:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <GroupCard trades={dataset.trades} />
        <HistoryCard trades={dataset.trades} accountNumbers={accountNumbers} />
      </div>
    </div>
  );
}

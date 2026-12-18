import { groupTradeStats, TRADE_GROUPINGS, type Trade, type TradeGrouping } from '@onlyroi/core';
import { Button, Card, CardBody, CardHeader, Segmented } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { formatWeekday } from '../../format/date';
import { barShare, orderGroups } from './group-order';
import { GroupRow } from './group-row';

const LABEL_OF: Record<TradeGrouping, (key: string) => string> = {
  symbol: (key) => key,
  weekday: formatWeekday,
  hour: (key) => `${key}:00`,
};
// Enough to fill the card beside the history without the list running the page long.
const SHOWN = 8;

export function GroupCard({ trades }: { trades: readonly Trade[] }) {
  const text = COPY.trades;
  const [grouping, setGrouping] = useState<TradeGrouping>('symbol');
  const [open, setOpen] = useState(false);
  const groups = useMemo(() => orderGroups(groupTradeStats(trades, grouping), grouping), [trades, grouping]);
  // Only symbols are cut short: a week or a day read wrong with rows missing.
  const cut = grouping === 'symbol' && !open && groups.length > SHOWN;
  const rows = cut ? groups.slice(0, SHOWN) : groups;
  return (
    <Card>
      <CardHeader
        title={text.groupTitle}
        action={
          <Segmented<TradeGrouping>
            label={text.groupBy}
            value={grouping}
            options={TRADE_GROUPINGS.map((value) => ({ value, label: text.groupings[value] }))}
            onChange={setGrouping}
          />
        }
      />
      <CardBody>
        <ul>
          {rows.map((group) => (
            <GroupRow
              key={group.key}
              label={LABEL_OF[grouping](group.key)}
              group={group}
              share={barShare(group.stats.net, groups)}
            />
          ))}
        </ul>
        {grouping === 'symbol' && groups.length > SHOWN ? (
          <Button size="sm" variant="secondary" className="mt-3" onClick={() => setOpen(!open)}>
            {open ? text.showFewer : text.showAll(groups.length)}
          </Button>
        ) : null}
      </CardBody>
    </Card>
  );
}

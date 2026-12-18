import { groupBy, type Dataset } from '@onlyroi/core';
import { CardBody, CardHeader, GlowFrame, Segmented } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { useSource } from '../../data/source-context';
import { challengeEdits } from './challenge-edits';
import { CHALLENGE_FILTERS, countChallenges, filterChallenges, type ChallengeFilter } from './challenge-filter';
import { ChallengeItem } from './challenge-item';
import { buildChallengeRows } from './challenge-rows';

/** Every challenge as one line, the most recently bought first; a line opens to the accounts it went through. */
export function ChallengesTab({ dataset }: { dataset: Dataset }) {
  const text = COPY.challenges;
  const source = useSource();
  const [filter, setFilter] = useState<ChallengeFilter>('all');
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => buildChallengeRows(dataset), [dataset]);
  const counts = useMemo(() => countChallenges(rows), [rows]);
  const shown = useMemo(() => filterChallenges(rows, filter), [rows, filter]);
  const trades = useMemo(() => groupBy(dataset.trades, (trade) => trade.accountId), [dataset]);
  const edits = useMemo(() => challengeEdits(source), [source]);

  return (
    <div className="@container/page">
      <GlowFrame seamless>
        <CardHeader
          title={text.title}
          action={
            <Segmented<ChallengeFilter>
              label={text.filters.label}
              value={filter}
              options={CHALLENGE_FILTERS.map((value) => ({
                value,
                label: text.filters[value],
                count: counts[value],
              }))}
              onChange={setFilter}
            />
          }
        />
        <CardBody>
          {shown.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">{text.noMatches}</p>
          ) : (
            <ul aria-label={text.list} className="flex flex-col gap-0.5">
              {shown.map((row) => (
                <ChallengeItem
                  key={row.challenge.id}
                  row={row}
                  open={row.challenge.id === open}
                  onToggle={() => setOpen((current) => (current === row.challenge.id ? null : row.challenge.id))}
                  trades={trades}
                  edits={edits}
                />
              ))}
            </ul>
          )}
        </CardBody>
      </GlowFrame>
    </div>
  );
}

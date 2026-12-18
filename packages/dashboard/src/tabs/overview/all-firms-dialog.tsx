import type { FirmSummary } from '@onlyroi/core';
import { cn, Dialog, SearchField, Segmented } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { formatSignedMoney } from '../../format/money';
import { formatPercent } from '../../format/number';
import { useFirmName } from '../../shared/firm-names';
import { AllFirmsRow } from './all-firms-row';
import { FIRM_SORTS, sortFirms, type FirmSort } from './firm-sorts';
import { moneyTone } from '../../shared/money-tone';

interface AllFirmsDialogProps {
  rows: readonly FirmSummary[];
  onClose(): void;
}

const HEAD = 'pb-2 text-[11px] font-medium tracking-[.08em] text-ink-muted uppercase';

export function AllFirmsDialog({ rows, onClose }: AllFirmsDialogProps) {
  const text = COPY.overview.firms;
  const nameOf = useFirmName();
  const [sort, setSort] = useState<FirmSort>('best');
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matching = needle ? rows.filter((row) => nameOf(row.firm).toLowerCase().includes(needle)) : rows;
    return sortFirms(matching, sort);
  }, [rows, sort, query, nameOf]);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={text.allTitle(rows.length)} closeLabel={text.close}>
      <div className="flex flex-col gap-3 pb-3">
        <SearchField label={text.search} value={query} onChange={(event) => setQuery(event.target.value)} />
        <Segmented<FirmSort>
          label={text.sortLabel}
          value={sort}
          options={FIRM_SORTS.map((value) => ({ value, label: text.sorts[value] }))}
          onChange={setSort}
          className="self-start"
        />
      </div>
      {shown.length === 0 ? (
        <p className="text-sm text-ink-muted">{text.noMatch}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className={cn(HEAD, 'text-left')}>
                {text.columns.firm}
              </th>
              <th scope="col" className={cn(HEAD, 'text-right')}>
                {text.columns.net}
              </th>
              <th scope="col" className={cn(HEAD, 'text-right')}>
                {text.columns.roi}
              </th>
              <th scope="col" className={cn(HEAD, 'text-right')}>
                {text.columns.funded}
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <AllFirmsRow
                key={row.firm}
                firm={row.firm}
                net={formatSignedMoney(row.overview.net)}
                netTone={moneyTone(row.overview.net)}
                roi={formatPercent(row.overview.roi)}
                funded={text.fundedOf(row.funnel.fundedCount, row.overview.challengeCount)}
              />
            ))}
          </tbody>
        </table>
      )}
    </Dialog>
  );
}

import { Button, DateRangePicker, RefreshIcon, SelectMenu, type SelectOption } from '@onlyroi/ui';
import { useMemo } from 'react';
import { COPY } from '../copy';
import { useSource } from '../data/source-context';
import type { FirmStatus } from '../data/types';
import type { Route } from '../state/route';
import { datePresets } from './date-presets';
import { FirmMark } from './firm-mark';
import { rangeSummary } from './range-summary';

// The dropdown cannot hold an empty value, so "every firm" has a name of its own.
const ALL_FIRMS = 'all';

interface FilterBarProps {
  route: Route;
  firms: readonly FirmStatus[];
  onChange(change: Partial<Route>): void;
}

export function FilterBar({ route, firms, onChange }: FilterBarProps) {
  const text = COPY.filters;
  const sync = COPY.settings.firms;
  const source = useSource();
  const options = useMemo<SelectOption[]>(
    () => [
      { value: ALL_FIRMS, label: text.allFirms },
      ...firms
        .filter((firm) => firm.syncState !== 'never')
        .map((firm) => ({
          value: firm.slug,
          label: firm.name,
          icon: <FirmMark firm={firm} />,
          action: {
            label: firm.syncing ? sync.syncingFor(firm.name) : sync.syncFor(firm.name),
            icon: <RefreshIcon spinning={firm.syncing} />,
            disabled: firm.syncing,
            onSelect: () => void source.syncFirm(firm.slug),
          },
        })),
    ],
    [firms, text.allFirms, sync, source],
  );
  const presets = useMemo(() => datePresets(new Date()), []);
  const range = { from: route.from, to: route.to };
  const active = route.firms.length > 0 || route.from !== '' || route.to !== '';
  return (
    <div role="group" aria-label={text.label} className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
      <SelectMenu
        label={text.firm}
        value={route.firms[0] ?? ALL_FIRMS}
        options={options}
        onChange={(value) => onChange({ firms: value === ALL_FIRMS ? [] : [value] })}
        className="min-w-40 flex-1 sm:flex-none"
      />
      <DateRangePicker
        label={text.dates}
        summary={rangeSummary(range)}
        value={range}
        presets={presets}
        onChange={onChange}
        className="min-w-max flex-1 sm:flex-none"
      />
      {active ? (
        <Button size="sm" variant="ghost" onClick={() => onChange({ firms: [], from: '', to: '' })}>
          {text.clear}
        </Button>
      ) : null}
    </div>
  );
}

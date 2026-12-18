import { FIRM_CATEGORIES, type FirmCategory } from '@onlyroi/importers';
import { FIRM_METAS } from '@onlyroi/importers/firms';
import { cn, SearchField, SelectMenu } from '@onlyroi/ui';
import { useState } from 'react';
import { POPUP_COPY } from '../copy';
import { Chevron } from '../home/chevron';
import { openFirm } from '../home/open-firm';
import { useSummary } from '../home/use-summary';
import { useRunning } from '../sync/use-running';
import { filterFirms } from './filter-firms';
import { FirmMarks } from './firm-marks';
import { FirmRow } from './firm-row';

const MARKETS = FIRM_CATEGORIES.map((category) => ({
  value: category,
  label: POPUP_COPY.connect.categories[category],
}));
const isCategory = (value: string): value is FirmCategory => (FIRM_CATEGORIES as readonly string[]).includes(value);

interface ConnectViewProps {
  onBack(): void;
  /** What picking a firm does. In the panel it opens the firm's site, where the sync is then started. */
  onChoose?: (slug: string) => void;
  help?: string;
  /** Lists every firm at full height, for a page that scrolls as a whole. */
  fill?: boolean;
}

/** Every supported firm, by market, with a search. Reached from the header button; Back returns to the main screen. */
export function ConnectView({
  onBack,
  onChoose = openFirm,
  help = POPUP_COPY.connect.help,
  fill = false,
}: ConnectViewProps) {
  const text = POPUP_COPY.connect;
  const summary = useSummary();
  const [category, setCategory] = useState<FirmCategory>('cfd');
  const [search, setSearch] = useState('');
  const connected = new Set(
    (summary?.firms ?? []).filter((firm) => firm.syncState !== 'never').map((firm) => firm.slug),
  );
  const syncing = new Set(useRunning().map((run) => run.firm));
  const shown = filterFirms(FIRM_METAS, category, search);

  return (
    <section aria-labelledby="connect-title" className="flex min-h-0 flex-1 flex-col gap-3">
      <header className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="-ml-1 flex cursor-pointer items-center gap-1 rounded px-1.5 py-1 text-xs text-ink-medium transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-accent-hover"
        >
          <Chevron direction="left" />
          {text.back}
        </button>
        <h2 id="connect-title" className="text-sm font-semibold text-ink">
          {text.title}
        </h2>
      </header>
      <p className="text-xs text-ink-muted">{help}</p>
      <div className="flex gap-2">
        <SearchField
          label={text.search}
          autoFocus
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1"
        />
        <SelectMenu
          label={text.categoriesLabel}
          value={category}
          options={MARKETS}
          onChange={(value) => {
            if (isCategory(value)) setCategory(value);
          }}
          className="w-28 flex-none"
        />
      </div>
      {shown.length > 0 ? (
        <ul className="flex-1 divide-y divide-white/6 overflow-y-auto rounded-xl bg-white/[0.03]">
          {shown.map((firm) => (
            <FirmRow
              key={firm.slug}
              slug={firm.slug}
              name={firm.name}
              label={POPUP_COPY.home.open(firm.name)}
              detail={
                <FirmMarks
                  beta={firm.stage === 'beta'}
                  connected={connected.has(firm.slug)}
                  syncing={syncing.has(firm.slug)}
                />
              }
              onOpen={() => onChoose(firm.slug)}
            />
          ))}
        </ul>
      ) : (
        <p role="status" className="rounded-xl bg-white/[0.03] px-3 py-6 text-center text-xs text-ink-muted">
          {search.trim() ? text.noMatch : text.emptyCategory(text.categories[category])}
        </p>
      )}
    </section>
  );
}

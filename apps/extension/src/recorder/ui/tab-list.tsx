import { Badge, Button } from '@onlyroi/ui';
import { RECORDER_COPY } from '../copy';
import type { OpenTab } from './use-tabs';

interface TabListProps {
  tabs: readonly OpenTab[];
  /** The hosts already being recorded. */
  recorded: ReadonlySet<string>;
  onRecord(tab: OpenTab): void;
  onRefresh(): void;
}

export function TabList({ tabs, recorded, onRecord, onRefresh }: TabListProps) {
  const text = RECORDER_COPY.steps.choose;
  if (tabs.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">{text.none}</p>
        <Button size="sm" variant="secondary" onClick={onRefresh}>
          {text.refresh}
        </Button>
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {tabs.map((tab) => (
        <li key={tab.id} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-white/4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{tab.host}</p>
            <p className="truncate text-xs text-ink-muted">{tab.title}</p>
          </div>
          {recorded.has(tab.host) ? (
            <Badge>{text.recording}</Badge>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => onRecord(tab)}>
              {text.record}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

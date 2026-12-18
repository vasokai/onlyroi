import { CheckMark, cn } from '@onlyroi/ui';
import type { Checklist } from '../checklist';
import { RECORDER_COPY } from '../copy';

const ROWS = ['accounts', 'purchases', 'trades', 'payouts', 'secondPage'] as const;

const seen = (list: Checklist, row: (typeof ROWS)[number]) => (row === 'secondPage' ? list.secondPage : list[row] > 0);

export function ChecklistView({ list }: { list: Checklist }) {
  const text = RECORDER_COPY.checklist;
  return (
    <div className="flex flex-col gap-2">
      <ul aria-label={text.label} className="flex flex-col gap-1.5">
        {ROWS.map((row) => {
          const done = seen(list, row);
          return (
            <li key={row} className="flex items-center gap-3 text-sm">
              <span
                className={cn(
                  'grid size-5 flex-none place-items-center rounded-md',
                  done ? 'bg-accent text-on-accent' : 'bg-white/6 text-transparent',
                )}
              >
                <CheckMark className="size-3" />
              </span>
              <span className={done ? 'text-ink' : 'text-ink-muted'}>{text[row]}</span>
              <span className="sr-only">{done ? text.seen : text.waiting}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-ink-dim tabular-nums" role="status">
        {text.requests(list.requests)}
      </p>
    </div>
  );
}

import { Button } from '@onlyroi/ui';
import { COPY } from '../../copy';

interface PagerProps {
  page: number;
  pages: number;
  onChange(page: number): void;
}

export function Pager({ page, pages, onChange }: PagerProps) {
  const text = COPY.trades;
  return (
    <nav className="mt-3 flex items-center justify-end gap-3" aria-label={text.historyTitle}>
      <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {text.previous}
      </Button>
      <span className="text-xs text-ink-muted" aria-live="polite">
        {text.page(page, pages)}
      </span>
      <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        {text.next}
      </Button>
    </nav>
  );
}

import { cn } from '@onlyroi/ui';
import { RECORDER_COPY } from '../copy';
import type { KeptText } from '../types';

interface KeptWordsProps {
  kept: readonly KeptText[];
  hidden: ReadonlySet<string>;
  onToggle(value: string): void;
}

/** Every word left readable in the file. Pressing one hides it everywhere it appears. */
export function KeptWords({ kept, hidden, onToggle }: KeptWordsProps) {
  const text = RECORDER_COPY.review;
  const words = [...new Set([...kept.map((entry) => entry.value), ...hidden])].sort((a, b) => a.localeCompare(b));
  const counts = new Map(kept.map((entry) => [entry.value, entry.count]));
  if (words.length === 0) return <p className="text-sm text-ink-muted">{text.keptNone}</p>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {words.map((word) => {
        const off = hidden.has(word);
        return (
          <li key={word}>
            <button
              type="button"
              aria-pressed={off}
              aria-label={off ? text.show(word) : text.hide(word)}
              onClick={() => onToggle(word)}
              className={cn(
                'flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent-hover',
                off ? 'bg-white/3 text-ink-dim line-through' : 'bg-white/8 text-ink hover:bg-white/12',
              )}
            >
              {word}
              {off ? null : <span className="text-ink-dim tabular-nums">{text.times(counts.get(word) ?? 0)}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

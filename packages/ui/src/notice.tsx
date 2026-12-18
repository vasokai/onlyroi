import type { ReactNode } from 'react';
import { cn } from './cn';

const TONES = {
  info: 'border-line-strong bg-white/4 text-ink-medium',
  warning: 'border-accent/25 bg-accent-soft text-ink',
  error: 'border-warn/30 bg-warn-soft text-warn',
} as const;

export function Notice({ tone = 'info', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-md border px-3 py-2 text-sm', TONES[tone])}>
      {children}
    </p>
  );
}

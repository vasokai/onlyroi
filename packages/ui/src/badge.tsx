import type { ReactNode } from 'react';
import { cn } from './cn';

const TONES = {
  neutral: 'bg-white/[0.06] text-ink-medium',
  accent: 'bg-accent-soft text-accent',
  gain: 'bg-gain-soft text-gain',
  loss: 'bg-loss-soft text-loss',
} as const;

export type BadgeTone = keyof typeof TONES;

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cn('inline-flex items-center rounded px-2 py-[3px] text-xs', TONES[tone])}>{children}</span>;
}

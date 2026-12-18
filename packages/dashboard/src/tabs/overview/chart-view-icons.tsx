import type { ReactNode } from 'react';
import type { ChartView } from './chart-views';

const ICON = {
  'aria-hidden': true,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'size-4 flex-none text-ink-muted',
} as const;

export const CHART_VIEW_ICONS: Record<ChartView, ReactNode> = {
  net: (
    <svg {...ICON}>
      <path d="M2 11.5 6 7.5l3 2 5-6v10H2z" fill="currentColor" stroke="none" opacity={0.3} />
      <path d="M2 11.5 6 7.5l3 2 5-6" />
    </svg>
  ),
  firms: (
    <svg {...ICON}>
      <path d="M8 2v12" opacity={0.5} />
      <path d="M8 4.5h5M5 8h7M6 11.5h3" />
    </svg>
  ),
};

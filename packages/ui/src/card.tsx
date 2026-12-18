import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export const CARD_CLASS = 'rounded-2xl border border-white/8 bg-linear-to-b from-[#0d0d10] to-[#08080a] shadow-card';

/** A section of a page: the page's own black inside a hairline, the surface the lit card at its head has. */
export const PANEL_CLASS = 'rounded-2xl bg-ground inset-ring inset-ring-white/8';

// Below `sm` a section has no box and no side padding of its own: the page reads as one screen, as an app does.
const SEAMLESS_CLASS = 'sm:rounded-2xl sm:bg-ground sm:inset-ring sm:inset-ring-white/8 max-sm:px-0!';

interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Keeps its box at every width. For one item among several, which needs its edge to be told apart. */
  boxed?: boolean;
}

export function Card({ boxed = false, className, ...props }: CardProps) {
  return <section className={cn(boxed ? PANEL_CLASS : SEAMLESS_CLASS, className)} {...props} />;
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 px-5 pt-5 max-sm:px-0">
      <div>
        <h2 className="text-[17px] leading-[1.3] font-semibold tracking-[-.02em] text-ink">{title}</h2>
        {description ? <p className="mt-1 text-xs text-ink-muted">{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 max-sm:px-0', className)} {...props} />;
}

import { cn } from '@onlyroi/ui';
import type { ReactNode } from 'react';

interface SettingsLinkProps {
  href: string;
  current: boolean;
  children: ReactNode;
}

export function SettingsLink({ href, current, children }: SettingsLinkProps) {
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'block rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent-hover',
        current ? 'bg-white/8 font-medium text-ink' : 'text-ink-muted hover:bg-white/4 hover:text-ink',
      )}
    >
      {children}
    </a>
  );
}

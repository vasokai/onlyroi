import { cn, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import type { TabId } from '../state/route';
import { TabIcon } from './tab-icon';

interface TabLinkProps {
  tab: TabId;
  label: string;
  href: string;
  current: boolean;
  /** Never shows its name beside the icon, however wide the row. */
  iconOnly?: boolean;
}

export function TabLink({ tab, label, href, current, iconOnly = false }: TabLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={href}
          aria-current={current ? 'page' : undefined}
          className={cn(
            'relative z-10 flex h-9 min-w-9 items-center justify-center rounded-md px-2.5 text-sm transition-colors duration-200',
            'focus-visible:outline-2 focus-visible:outline-accent-hover',
            current ? 'text-ink' : 'text-ink-medium hover:text-ink',
          )}
        >
          <TabIcon tab={tab} />
          {/* The names snap open and shut, so the highlight has a settled place to slide to. */}
          <span className={iconOnly ? 'sr-only' : current ? 'pl-2' : 'sr-only xl:not-sr-only xl:pl-2'}>{label}</span>
        </a>
      </TooltipTrigger>
      {/* The name is already beside the icon wherever the row is wide enough to spell every page out. */}
      {current && !iconOnly ? null : (
        <TooltipContent side="bottom" className={iconOnly ? undefined : 'xl:hidden'}>
          {label}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

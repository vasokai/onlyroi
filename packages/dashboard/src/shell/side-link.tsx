import { cn, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import type { TabId } from '../state/route';
import { TabIcon } from './tab-icon';

interface SideLinkProps {
  tab: TabId;
  label: string;
  href: string;
  current: boolean;
  onSelect?(tab: TabId): void;
}

/** One page in the side bar: its icon, which says its name when pointed at. */
export function SideLink({ tab, label, href, current, onSelect }: SideLinkProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={href}
          aria-label={label}
          aria-current={current ? 'page' : undefined}
          onClick={() => onSelect?.(tab)}
          className={cn(
            'relative z-10 grid size-11 place-items-center rounded-xl transition-colors duration-200',
            'focus-visible:outline-2 focus-visible:outline-accent-hover',
            current ? 'text-on-accent' : 'text-ink-medium hover:bg-white/6 hover:text-white',
          )}
        >
          <TabIcon tab={tab} />
        </a>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

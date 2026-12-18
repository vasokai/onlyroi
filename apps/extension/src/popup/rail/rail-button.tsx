import { TabIcon } from '@onlyroi/dashboard';
import { cn, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import type { Place } from './places';

interface RailButtonProps {
  place: Place;
  label: string;
  current: boolean;
  onSelect(place: Place): void;
}

export function RailButton({ place, label, current, onSelect }: RailButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-current={current ? 'page' : undefined}
          onClick={() => onSelect(place)}
          className={cn(
            'flex size-9 flex-none cursor-pointer items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent-hover',
            current
              ? 'bg-accent-soft text-accent inset-ring inset-ring-accent/40'
              : 'bg-white/4 text-ink-medium hover:bg-white/10 hover:text-white',
          )}
        >
          <TabIcon tab={place} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

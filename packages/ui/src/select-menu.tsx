'use client';

import { Select } from 'radix-ui';
import type { KeyboardEvent, ReactNode, SyntheticEvent } from 'react';
import { cn } from './cn';
import { POPUP_CLASS, TRIGGER_CLASS } from './control';
import { groupOptions } from './group-options';
import { CheckMark } from './icons/check-mark';
import { ChevronIcon } from './icons/chevron-icon';

export interface SelectOption {
  value: string;
  label: string;
  /** Shown before the label, in the list and in the closed control. */
  icon?: ReactNode;
  /** Shown after the label, such as a total for that choice. */
  detail?: ReactNode;
  /** A heading the option is listed under; options of one group must come together. */
  group?: string;
  /** Something to do with the option without choosing it, shown at its right edge. Pointer only. */
  action?: SelectAction;
}

export interface SelectAction {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  onSelect(): void;
}

interface SelectMenuProps {
  /** The accessible name; the control itself shows the chosen option. */
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange(value: string): void;
  /** What the closed control says while nothing is chosen, which is when `value` is empty. */
  placeholder?: string;
  className?: string;
}

const ITEM =
  'flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-ink-medium outline-none select-none data-[highlighted]:bg-white/6 data-[highlighted]:text-ink data-[state=checked]:text-accent';

// The list chooses an option on pointer-up and on Enter or Space, so the action keeps those to itself.
const keep = (event: SyntheticEvent) => event.stopPropagation();
// Every other key, Escape above all, still reaches the list.
const keepChoosingKeys = (event: KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
};

// Not `disabled`: a button that disables itself under the pointer drops focus out of the list, which then
// no longer hears Escape.
function OptionAction({ action }: { action: SelectAction }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={action.label}
      title={action.label}
      aria-disabled={action.disabled || undefined}
      onPointerDown={keep}
      onPointerUp={keep}
      onKeyDown={keepChoosingKeys}
      onClick={(event) => {
        keep(event);
        if (!action.disabled) action.onSelect();
      }}
      className="-mr-1 grid size-7 cursor-pointer place-items-center rounded text-ink-muted transition-colors duration-200 hover:bg-white/10 hover:text-ink aria-disabled:cursor-default aria-disabled:text-accent aria-disabled:hover:bg-transparent"
    >
      {action.icon}
    </button>
  );
}

function Option({ option }: { option: SelectOption }) {
  return (
    <Select.Item value={option.value} className={ITEM}>
      {option.icon}
      <Select.ItemText>{option.label}</Select.ItemText>
      {option.detail}
      <span className="ml-auto flex items-center gap-1 pl-3">
        <Select.ItemIndicator className="text-accent">
          <CheckMark />
        </Select.ItemIndicator>
        {option.action ? <OptionAction action={option.action} /> : null}
      </span>
    </Select.Item>
  );
}

export function SelectMenu({ label, value, options, onChange, placeholder, className }: SelectMenuProps) {
  const current = options.find((option) => option.value === value);
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger aria-label={label} className={cn(TRIGGER_CLASS, 'justify-between', className)}>
        <span className="flex min-w-0 items-center gap-2">
          {current?.icon}
          <span className="truncate">
            <Select.Value placeholder={placeholder} />
          </span>
          {current?.detail}
        </span>
        <Select.Icon asChild>
          <ChevronIcon className="text-ink-muted" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            POPUP_CLASS,
            'max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width)',
          )}
        >
          <Select.Viewport>
            {groupOptions(options).map(([group, grouped]) =>
              group ? (
                <Select.Group key={group}>
                  <Select.Label className="px-2 pt-2 pb-1 text-[11px] font-medium tracking-[.08em] text-ink-muted uppercase">
                    {group}
                  </Select.Label>
                  {grouped.map((option) => (
                    <Option key={option.value} option={option} />
                  ))}
                </Select.Group>
              ) : (
                grouped.map((option) => <Option key={option.value} option={option} />)
              ),
            )}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

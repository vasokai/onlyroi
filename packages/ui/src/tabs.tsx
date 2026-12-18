'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from './cn';

export const Tabs = TabsPrimitive.Root;

export function TabList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  // Sideways only: an open vertical overflow makes a dialog's scroll lock swallow the wheel over the tabs.
  return (
    <TabsPrimitive.List
      className={cn('flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line', className)}
      {...props}
    />
  );
}

interface TabProps {
  value: string;
  /** Sits after the name, such as how many items the tab holds. */
  badge?: ReactNode;
  children: ReactNode;
}

export function Tab({ value, badge, children }: TabProps) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className="-mb-px flex flex-none cursor-pointer items-center gap-2 border-b-2 border-transparent px-3 py-2 text-sm text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-hover data-[state=active]:border-accent data-[state=active]:text-ink"
    >
      {children}
      {badge}
    </TabsPrimitive.Trigger>
  );
}

export function TabPanel({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn('focus-visible:outline-none', className)} {...props} />;
}

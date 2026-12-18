import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from './cn';

// Inside a card a table runs to both edges: its rows cross the card's 20px padding, and its outer cells keep to it.
export const TABLE_SCROLL_CLASS =
  'overflow-x-auto sm:-mx-5 sm:[&>table>*>tr>*:first-child]:pl-5 sm:[&>table>*>tr>*:last-child]:pr-5';

export function TableScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={TABLE_SCROLL_CLASS} role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}

export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return <table className={cn('w-full border-collapse text-left text-sm', className)} {...props} />;
}

interface CellAlign {
  numeric?: boolean;
}

export function Th({ numeric, className, ...props }: ThHTMLAttributes<HTMLTableCellElement> & CellAlign) {
  return (
    <th
      scope="col"
      className={cn(
        'border-b border-line px-3 py-2 text-xs font-medium whitespace-nowrap text-ink-muted',
        numeric && 'text-right',
        className,
      )}
      {...props}
    />
  );
}

export function Td({ numeric, className, ...props }: TdHTMLAttributes<HTMLTableCellElement> & CellAlign) {
  return (
    <td
      className={cn(
        'border-b border-line px-3 py-2 whitespace-nowrap text-ink',
        numeric && 'text-right tabular-nums',
        className,
      )}
      {...props}
    />
  );
}

import { cn } from '@onlyroi/ui';
import { formatMoney, formatSignedMoney } from '../format/money';

interface ResultMoneyProps {
  value: number | null;
  /** Shows a plus on a gain. A loss always carries its minus. */
  signed?: boolean;
  className?: string;
}

/** A result in money: green when it was made, quiet when it was lost. */
export function ResultMoney({ value, signed = false, className }: ResultMoneyProps) {
  if (value === null) return <span className={cn('text-ink-muted', className)}>–</span>;
  return (
    <span className={cn('tabular-nums', value > 0 && 'text-gain', value < 0 && 'text-ink-medium', className)}>
      {signed ? formatSignedMoney(value) : formatMoney(value)}
    </span>
  );
}

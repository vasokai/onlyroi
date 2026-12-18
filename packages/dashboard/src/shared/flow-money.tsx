import NumberFlow, { type Format } from '@number-flow/react';
import { formatMoney, formatSignedMoney } from '../format/money';
import { useRolledValue } from './use-rolled-value';

const USD: Format = { style: 'currency', currency: 'USD' };
const SIGNED_USD: Format = { ...USD, signDisplay: 'exceptZero' };
// Short, so a number that follows the pointer settles before the next one arrives.
const QUICK = { duration: 320, easing: 'cubic-bezier(0.2, 0, 0, 1)' };

interface FlowMoneyProps {
  value: number;
  /** Shows a plus on a gain; an amount that is only ever spent or received goes without. */
  signed?: boolean;
  /** While it follows the pointer: a short roll instead of NumberFlow's own spring. */
  quick?: boolean;
  className?: string;
}

/** A dollar amount whose digits roll to their new value when it changes. */
export function FlowMoney({ value, signed = false, quick = false, className }: FlowMoneyProps) {
  const { tone, shown } = useRolledValue(value);
  return (
    <span className={className}>
      {/* The rolling digits are separate elements, which a screen reader would spell out one by one. */}
      <span className="sr-only">{signed ? formatSignedMoney(value) : formatMoney(value)}</span>
      <NumberFlow
        key={tone}
        aria-hidden="true"
        value={shown}
        format={signed ? SIGNED_USD : USD}
        locales="en-US"
        spinTiming={quick ? QUICK : undefined}
        transformTiming={quick ? QUICK : undefined}
      />
    </span>
  );
}

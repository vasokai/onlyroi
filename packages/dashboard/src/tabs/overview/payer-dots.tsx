import type { FirmPayouts } from '@onlyroi/core';
import { COPY } from '../../copy';
import { PayerDot } from './payer-dot';

interface PayerDotsProps {
  payers: readonly FirmPayouts[];
  /** How many logos fit; the rest are counted, so a month paid by eight firms stays one line. */
  shown?: number;
}

export function PayerDots({ payers, shown = 3 }: PayerDotsProps) {
  const text = COPY.overview.months;
  if (payers.length === 0) return null;
  const rest = payers.length - shown;
  return (
    <ul aria-label={text.payersLabel} className="flex flex-none items-center">
      {payers.slice(0, shown).map((payer) => (
        <PayerDot key={payer.firm} payer={payer} />
      ))}
      {rest > 0 ? (
        <li className="ml-1 text-[10px] text-ink-muted tabular-nums">
          <span aria-hidden="true">{text.morePayers(rest)}</span>
          <span className="sr-only">{text.morePayersLabel(rest)}</span>
        </li>
      ) : null}
    </ul>
  );
}

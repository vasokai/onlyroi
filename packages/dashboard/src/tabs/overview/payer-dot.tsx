import type { FirmPayouts } from '@onlyroi/core';
import { Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney } from '../../format/money';
import { useFirm } from '../../shared/firm-names';
import { FirmMark } from '../../shell/firm-mark';

/** One firm that paid out in a month: its logo, and on hover what it paid. */
export function PayerDot({ payer }: { payer: FirmPayouts }) {
  const text = COPY.overview.months;
  const firm = useFirm(payer.firm);
  if (!firm) return null;
  const amount = formatMoney(payer.amount);
  return (
    <li className="-ml-1 first:ml-0">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={text.payerLabel(firm.name, amount, payer.count)}
            className="block cursor-default rounded-full ring-2 ring-ground transition-transform duration-200 hover:z-10 hover:scale-110 focus-visible:outline-2 focus-visible:outline-accent-hover"
          >
            <FirmMark firm={firm} round />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p className="font-medium text-ink">{firm.name}</p>
          <p className="mt-0.5 text-ink-muted">
            <span className="font-medium text-gain tabular-nums">{amount}</span> {text.payoutCount(payer.count)}
          </p>
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

import type { MonthRow } from '@onlyroi/core';
import { Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney, formatShortMoney, formatSignedMoney } from '../../format/money';
import { moneyTone } from '../../shared/money-tone';
import type { BarScale } from './bar-scale';
import { FEE_ROWS, PAYOUT_ROWS, squareRows } from './square-rows';
import { SquareStack } from './square-stack';

interface MonthBarProps {
  /** The month's short name, e.g. "Dec". */
  name: string;
  year: string;
  row: MonthRow | null;
  scale: BarScale;
}

export function MonthBar({ name, year, row, scale }: MonthBarProps) {
  const text = COPY.overview.months;
  const payouts = row?.payouts ?? 0;
  const fees = row?.fees ?? 0;
  const net = row?.net ?? 0;
  const challenges = row?.challengeCount ?? 0;
  return (
    <li className="flex min-w-0 flex-col">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={text.barLabel(
              `${name} ${year}`,
              formatMoney(payouts),
              formatMoney(fees),
              formatSignedMoney(net),
            )}
            className="group flex cursor-default flex-col items-center rounded-md py-1 transition-colors duration-200 hover:bg-white/[0.03] focus-visible:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-accent-hover"
          >
            <span className="h-4 text-[10px] leading-4 text-gain tabular-nums max-sm:hidden">
              {payouts > 0 ? formatShortMoney(payouts) : null}
            </span>
            {/* 12 and 5 are PAYOUT_ROWS and FEE_ROWS: the line sits where a full year of squares ends. */}
            <span className="flex h-[calc(12*var(--step))] w-full items-end justify-center">
              <SquareStack kind="payouts" rows={squareRows(payouts, scale.payouts, PAYOUT_ROWS)} />
            </span>
            <span className="my-0.5 h-px w-full bg-white/10" />
            <span className="flex h-[calc(5*var(--step))] w-full items-start justify-center">
              <SquareStack kind="fees" rows={squareRows(fees, scale.fees, FEE_ROWS)} />
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="min-w-40">
          <p className="font-medium text-ink">
            {name} {year}
          </p>
          <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-ink-muted">
            <dt>{text.net}</dt>
            <dd className={`text-right font-medium tabular-nums ${moneyTone(net)}`}>{formatSignedMoney(net)}</dd>
            <dt>{text.payouts}</dt>
            <dd className="text-right text-ink tabular-nums">{formatMoney(payouts)}</dd>
            <dt>{text.fees}</dt>
            <dd className="text-right text-ink tabular-nums">{formatMoney(fees)}</dd>
            <dt>{text.bought}</dt>
            <dd className="text-right text-ink tabular-nums">{challenges}</dd>
          </dl>
        </TooltipContent>
      </Tooltip>
      <span className="mt-1.5 truncate text-center text-[10px] leading-3 text-ink-muted">{name}</span>
    </li>
  );
}

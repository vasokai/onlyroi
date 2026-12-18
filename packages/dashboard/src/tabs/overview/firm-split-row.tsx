import { Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney, formatShortMoney, formatSignedMoney } from '../../format/money';
import { useFirm, useFirmName } from '../../shared/firm-names';
import { moneyTone } from '../../shared/money-tone';
import { FirmMark } from '../../shell/firm-mark';
import type { FirmSplit } from './firm-splits';

export function FirmSplitRow({ split }: { split: FirmSplit }) {
  const text = COPY.overview.curve.split;
  const firm = useFirm(split.firm);
  const name = useFirmName()(split.firm);
  return (
    <li>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={text.rowLabel(
              name,
              formatMoney(split.fees),
              formatMoney(split.payouts),
              formatSignedMoney(split.net),
            )}
            className="group grid h-8 w-full cursor-default grid-cols-[1.25rem_minmax(0,7rem)_minmax(0,1fr)_4.5rem] items-center gap-2.5 rounded-md px-1 text-left text-sm transition-colors duration-200 hover:bg-white/[0.03] focus-visible:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-accent-hover @max-sm:grid-cols-[1.25rem_minmax(0,1fr)_4rem]"
          >
            {firm ? <FirmMark firm={firm} /> : <span />}
            <span className="truncate text-ink @max-sm:hidden">{name}</span>
            <span aria-hidden="true" className="relative h-3">
              <span className="absolute -inset-y-1.5 left-1/2 w-px bg-white/15" />
              {/* The widths are the user's own amounts, which no fixed class can know. */}
              <span
                className="absolute inset-y-0 right-1/2 rounded-[3px] bg-ink-dim"
                style={{ width: `${split.feesShare * 50}%` }}
              />
              <span
                className="absolute inset-y-0 left-1/2 rounded-[3px] bg-gain transition-[filter] duration-200 group-hover:brightness-110"
                style={{ width: `${split.payoutsShare * 50}%` }}
              />
            </span>
            <span className={`text-right font-semibold tabular-nums ${moneyTone(split.net)}`}>
              {formatShortMoney(split.net)}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="min-w-40">
          <p className="font-medium text-ink">{name}</p>
          <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-ink-muted">
            <dt>{text.net}</dt>
            <dd className={`text-right font-medium tabular-nums ${moneyTone(split.net)}`}>
              {formatSignedMoney(split.net)}
            </dd>
            <dt>{text.payouts}</dt>
            <dd className="text-right text-ink tabular-nums">{formatMoney(split.payouts)}</dd>
            <dt>{text.fees}</dt>
            <dd className="text-right text-ink tabular-nums">{formatMoney(split.fees)}</dd>
            <dt>{text.bought}</dt>
            <dd className="text-right text-ink tabular-nums">{split.challenges}</dd>
          </dl>
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

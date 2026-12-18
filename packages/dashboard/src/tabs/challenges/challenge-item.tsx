import type { Trade } from '@onlyroi/core';
import { ChevronIcon, cn } from '@onlyroi/ui';
import { useId } from 'react';
import { COPY } from '../../copy';
import { formatDay } from '../../format/date';
import { formatMoney, formatSignedMoney } from '../../format/money';
import { useFirm } from '../../shared/firm-names';
import { moneyTone } from '../../shared/money-tone';
import { FirmMark } from '../../shell/firm-mark';
import { ChallengeDetail } from './challenge-detail';
import type { ChallengeEdits } from './challenge-edits';
import { challengeOutcome, type ChallengeOutcome } from './challenge-outcome';
import type { ChallengeRow } from './challenge-rows';
import { PhaseBlocks } from './phase-blocks';

function outcomeText(outcome: ChallengeOutcome): string {
  const text = COPY.challenges.outcome;
  switch (outcome.kind) {
    case 'running':
      return text.running(COPY.phases[outcome.phase]);
    case 'lost':
      return text.lost(COPY.phases[outcome.phase]);
    case 'paid':
      return outcome.running ? text.paidRunning : text.paid;
    case 'funded':
      return outcome.running ? text.fundedRunning : text.funded;
    case 'unlinked':
      return text.unlinked;
  }
}

interface ChallengeItemProps {
  row: ChallengeRow;
  open: boolean;
  onToggle(): void;
  trades: ReadonlyMap<string, readonly Trade[]>;
  edits: ChallengeEdits;
}

/** One challenge as a line: what it was, how far it got, what it cost and made. Its accounts open under it. */
export function ChallengeItem({ row, open, onToggle, trades, edits }: ChallengeItemProps) {
  const text = COPY.challenges;
  const { challenge } = row;
  const firm = useFirm(challenge.firm);
  const detailId = useId();
  return (
    <li className={cn('rounded-md transition-colors duration-200', open && 'bg-white/[0.035]')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailId}
        onClick={onToggle}
        className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors duration-200 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-accent-hover @xl/page:grid-cols-[auto_minmax(0,1fr)_auto_7rem_7rem_auto]"
      >
        {firm ? <FirmMark firm={firm} /> : <span className="size-5" />}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-medium text-ink">{challenge.program}</span>
          <span className="truncate text-xs text-ink-dim">
            {text.rowSub(formatDay(challenge.purchasedAt), outcomeText(challengeOutcome(row)))}
          </span>
        </span>
        <span className="@max-xl/page:hidden">
          <PhaseBlocks row={row} />
        </span>
        <span className="text-right text-[13px] text-ink-muted tabular-nums @max-xl/page:hidden">
          {challenge.fee === null ? null : text.feeShort(formatMoney(challenge.fee))}
        </span>
        <span className="text-right text-sm font-semibold tabular-nums">
          {row.net === null ? (
            <span className="text-accent">{text.addFee}</span>
          ) : (
            <span className={moneyTone(row.net)}>{formatSignedMoney(row.net)}</span>
          )}
        </span>
        <ChevronIcon direction={open ? 'down' : 'right'} className="text-ink-dim" />
      </button>
      {open ? (
        <div id={detailId}>
          <ChallengeDetail row={row} trades={trades} edits={edits} />
        </div>
      ) : null}
    </li>
  );
}

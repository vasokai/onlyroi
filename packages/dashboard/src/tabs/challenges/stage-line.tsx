import type { Trade } from '@onlyroi/core';
import { useId, useState } from 'react';
import { COPY } from '../../copy';
import { formatMoney } from '../../format/money';
import { AccountTrades } from './account-trades';
import type { ChallengeStep } from './challenge-rows';
import { StageEnding } from './stage-ending';

/** One account a challenge went through: its phase, how it ended, what it paid, and its trades on request. */
export function StageLine({ step, trades }: { step: ChallengeStep; trades: readonly Trade[] }) {
  const text = COPY.challenges;
  const { account } = step;
  const [showing, setShowing] = useState(false);
  const tradesId = useId();
  return (
    <li className="flex flex-col gap-3 border-t border-white/[0.05] py-2.5 first:border-t-0">
      <div className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 text-[13px] @xl/page:grid-cols-[5rem_minmax(0,1fr)_9rem_7rem]">
        <span className="font-medium text-ink">{COPY.phases[account.phase]}</span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-ink-dim">
          <span className="truncate">{text.stage.account(account.externalId)}</span>
          {trades.length > 0 ? (
            <button
              type="button"
              aria-expanded={showing}
              aria-controls={tradesId}
              onClick={() => setShowing((current) => !current)}
              className="cursor-pointer rounded text-ink-muted underline underline-offset-4 transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover"
            >
              {showing ? text.stage.hideTrades : text.stage.showTrades(trades.length)}
            </button>
          ) : null}
        </span>
        <span className="@max-xl/page:col-start-2">
          <StageEnding account={account} />
        </span>
        <span className="text-right text-ink tabular-nums @max-xl/page:col-start-3 @max-xl/page:row-start-1">
          {step.paidOut > 0 ? formatMoney(step.paidOut) : null}
        </span>
      </div>
      {showing ? (
        <div id={tradesId}>
          <AccountTrades account={account.externalId} trades={trades} />
        </div>
      ) : null}
    </li>
  );
}

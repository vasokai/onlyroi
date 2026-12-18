import type { Trade } from '@onlyroi/core';
import { EditableCell } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { useFirm } from '../../shared/firm-names';
import type { ChallengeEdits } from './challenge-edits';
import type { ChallengeRow } from './challenge-rows';
import { FeeValue } from './fee-value';
import { StageLine } from './stage-line';

const NO_TRADES: readonly Trade[] = [];

interface ChallengeDetailProps {
  row: ChallengeRow;
  trades: ReadonlyMap<string, readonly Trade[]>;
  edits: ChallengeEdits;
}

/** What opens under a challenge: each account it went through, then the fee and note the user may correct. */
export function ChallengeDetail({ row, trades, edits }: ChallengeDetailProps) {
  const text = COPY.challenges;
  const { challenge } = row;
  const firm = useFirm(challenge.firm);
  const caveat =
    firm?.phaseLinks === 'none'
      ? text.detail.unlinked(firm.name)
      : firm?.phaseLinks === 'matched' && row.steps.length > 1
        ? text.detail.matched(firm.name)
        : null;
  return (
    <div className="flex flex-col gap-3 px-3 pb-3 @xl/page:pl-12">
      {row.steps.length > 0 ? (
        <ul aria-label={text.stages}>
          {row.steps.map((step) => (
            <StageLine key={step.account.id} step={step} trades={trades.get(step.account.id) ?? NO_TRADES} />
          ))}
        </ul>
      ) : (
        <p className="text-xs text-ink-dim">{text.noAccounts}</p>
      )}
      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
        <div className="flex items-center gap-2">
          <dt className="text-ink-muted">{text.figures.fee}</dt>
          <dd className="flex items-center gap-1.5 text-ink tabular-nums">
            <EditableCell row={row} edit={edits.fee}>
              <FeeValue challenge={challenge} />
            </EditableCell>
          </dd>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <dt className="text-ink-muted">{text.detail.note}</dt>
          <dd className="min-w-0">
            <EditableCell row={row} edit={edits.note}>
              {challenge.note ?? <span className="text-ink-dim">{COPY.notes.add}</span>}
            </EditableCell>
          </dd>
        </div>
      </dl>
      {caveat ? <p className="max-w-prose text-xs text-ink-dim">{caveat}</p> : null}
    </div>
  );
}

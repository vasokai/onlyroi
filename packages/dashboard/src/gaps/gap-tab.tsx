import { Button } from '@onlyroi/ui';
import { COPY } from '../copy';
import { useFirm, useFirmName } from '../shared/firm-names';
import { FirmMark } from '../shell/firm-mark';
import { useGapDrafts } from './gap-drafts';
import { GapGroupView } from './gap-group';
import type { GapFirm, GapSection } from './gap-sections';
import { GAP_SPECS } from './gap-specs';

const text = COPY.gaps;

function FirmHeading({ firm }: { firm: GapFirm }) {
  const status = useFirm(firm.firm);
  const name = useFirmName()(firm.firm);
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
      {status ? <FirmMark firm={status} /> : null}
      {name}
      <span className="font-normal text-ink-muted">{firm.open > 0 ? text.left(firm.open) : text.settled}</span>
    </h3>
  );
}

export function GapTab({ section }: { section: GapSection }) {
  const drafts = useGapDrafts();
  const { field } = section;
  const listPrices = section.firms
    .flatMap((firm) => firm.groups)
    .flatMap((group) => group.rows)
    .filter((row) => row.gap?.kind === 'estimate');
  const estimates = listPrices.filter((row) => drafts.values[row.key] === undefined);
  // Each list price becomes that row's own figure, waiting to be saved with the rest.
  const confirmAll = () => {
    for (const row of estimates) drafts.set([row.key], GAP_SPECS[field].text(row.challenge));
  };
  return (
    <div className="flex flex-col gap-5 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">{text.fields[field].help}</p>
        {/* Kept while the tab has list prices at all, so typing in a row does not make the rows below it jump. */}
        {listPrices.length > 1 ? (
          <Button size="sm" variant="secondary" disabled={estimates.length === 0} onClick={confirmAll}>
            {text.confirmAll(estimates.length)}
          </Button>
        ) : null}
      </div>
      {section.firms.map((firm) => (
        <section key={firm.firm} className="flex flex-col gap-3">
          <FirmHeading firm={firm} />
          {firm.groups.map((group) => (
            <GapGroupView key={group.key} field={field} group={group} />
          ))}
        </section>
      ))}
    </div>
  );
}

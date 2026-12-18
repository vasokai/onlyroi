import type { Challenge } from '@onlyroi/core';
import { Badge } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney } from '../../format/money';
import { EditedMark } from '../../shared/edited-mark';

export function FeeValue({ challenge }: { challenge: Challenge }) {
  if (challenge.fee === null) return <span className="text-accent">{COPY.challenges.addFee}</span>;
  return (
    <>
      {challenge.feeSource === 'estimate' ? <Badge>{COPY.feeSources.estimate}</Badge> : null}
      {formatMoney(challenge.fee)}
      <EditedMark record={challenge} field="challenge.fee" />
    </>
  );
}

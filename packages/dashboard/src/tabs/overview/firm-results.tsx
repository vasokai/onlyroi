import type { Dataset, FirmSummary } from '@onlyroi/core';
import { Button } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { firmCertificate } from '../../certificate/certificate-figures';
import { faceOf } from '../../certificate/firm-face';
import { ShareButton } from '../../certificate/share-button';
import { COPY } from '../../copy';
import { useFirmName } from '../../shared/firm-names';
import { AllFirmsDialog } from './all-firms-dialog';
import { FirmFigures } from './firm-figures';
import { sortFirms } from './firm-sorts';

// Five keeps the card's height fixed however many firms are synced; the rest are one click away.
const SHOWN = 5;

interface FirmResultsProps {
  rows: readonly FirmSummary[];
  /** The results the rows sum up; with it, each firm's total can be shared as a certificate. */
  dataset?: Dataset;
}

export function FirmResults({ rows, dataset }: FirmResultsProps) {
  const firmName = useFirmName();
  const text = COPY.overview.firms;
  const [showingAll, setShowingAll] = useState(false);
  const best = useMemo(() => sortFirms(rows, 'best').slice(0, SHOWN), [rows]);
  const rest = rows.length - best.length;
  return (
    <div className="flex flex-col">
      <ul aria-label={text.title} className="flex flex-col">
        {best.map((summary) => (
          <FirmFigures
            key={summary.firm}
            summary={summary}
            action={
              dataset && summary.overview.payoutsReceived > 0 ? (
                <ShareButton
                  firms={[summary.firm]}
                  fileName={summary.firm}
                  label={COPY.certificate.shareFirm(firmName(summary.firm))}
                  make={(parts) => firmCertificate(dataset, summary.firm, faceOf(parts, summary.firm), parts.signer)}
                />
              ) : undefined
            }
          />
        ))}
      </ul>
      {rest > 0 ? (
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-xs text-ink-muted">{text.more(rest)}</span>
          <Button variant="ghost" size="sm" onClick={() => setShowingAll(true)}>
            {text.showAll(rows.length)}
          </Button>
        </div>
      ) : null}
      {showingAll ? <AllFirmsDialog rows={rows} onClose={() => setShowingAll(false)} /> : null}
    </div>
  );
}

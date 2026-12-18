import type { Dataset } from '@onlyroi/core';
import { useMemo } from 'react';
import { payingFirms, traderCertificate } from '../../certificate/certificate-figures';
import { ShareButton } from '../../certificate/share-button';
import { COPY } from '../../copy';

/** The way to turn the whole record into a certificate, from the overview card. */
export function ShareResults({ dataset }: { dataset: Dataset }) {
  const paying = useMemo(() => payingFirms(dataset), [dataset]);
  return (
    <ShareButton
      firms={paying}
      fileName={COPY.certificate.traderFile}
      variant="secondary"
      label={COPY.certificate.shareAccount}
      make={(parts) => traderCertificate(dataset, parts.firms, parts.signer)}
    />
  );
}

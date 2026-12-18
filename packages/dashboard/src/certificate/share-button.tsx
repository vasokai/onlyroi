import type { Certificate } from '@onlyroi/certificate';
import { Button } from '@onlyroi/ui';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { COPY } from '../copy';
import type { CertificateParts } from './use-certificate-parts';

// Fetched on the first press: drawing a certificate is no part of showing the results it is made from.
const CertificateDialog = lazy(() =>
  import('./certificate-dialog').then((module) => ({ default: module.CertificateDialog })),
);

interface ShareButtonProps {
  /** The firms the certificate shows, by their slugs. */
  firms: readonly string[];
  /** What the saved file is called after. */
  fileName: string;
  /** What it shares, said for a screen reader: every row's button reads "Share" otherwise. */
  label: string;
  make(parts: CertificateParts): Certificate;
  /** The words on the button, where "Share" alone would not say what. */
  children?: ReactNode;
  variant?: 'ghost' | 'secondary';
}

/** Opens a certificate for one result. The dialog, and what it loads, exist only while it is open. */
export function ShareButton({ firms, fileName, label, make, children, variant = 'ghost' }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size="sm" aria-label={label} onClick={() => setOpen(true)}>
        {children ?? COPY.certificate.share}
      </Button>
      {open ? (
        <Suspense fallback={null}>
          <CertificateDialog firms={firms} fileName={fileName} make={make} onClose={() => setOpen(false)} />
        </Suspense>
      ) : null}
    </>
  );
}

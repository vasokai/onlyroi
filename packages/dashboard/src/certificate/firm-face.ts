import type { FirmFace } from './certificate-figures';
import type { CertificateParts } from './use-certificate-parts';

/** The firm as a certificate shows it; one whose logo was not read in still has its name. */
export const faceOf = (parts: CertificateParts, slug: string): FirmFace =>
  parts.firms.get(slug) ?? { name: slug, logo: null };
